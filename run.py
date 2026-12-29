"""编译本地练习、分别测试，通过回环地址让游戏调用 C。只运行自己信任的代码。"""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import secrets
import shutil
import subprocess
import sys
import tempfile
import threading
import time
import webbrowser
import zlib
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

ROOT = Path(__file__).resolve().parent
HTML = ROOT/'game'/'classroom.html'
HTML_CHUNKS = ROOT/'game'/'classroom.chunks.json'
OPENING_MOVIE = 'student-opening.mp4'
LAKE_FILES = ('leixia/bg.webp', 'leixia/room.webp', 'leixia/furniture.webp', 'leixia/pair.webp', 'leixia/actors.webp', 'leixia/meng.webp',
              'leixia/town.webp', 'leixia/road.webp', 'leixia/gate.webp', 'leixia/pass.webp', 'leixia/extras.webp', 'leixia/guard.webp', 'leixia/jade.webp',
              'leixia/lie.webp', 'leixia/army.webp', 'leixia/maple.webp', 'leixia/raid.webp',
              'leixia/tribe.webp', 'leixia/council.webp', 'leixia/quarters.webp', 'leixia/kinsfolk.webp',
              'leixia/landing.webp', 'leixia/canal.webp', 'leixia/lute.mp3')
TUTOR_ART = ('tutor-yu-travel.webp', 'tutor-yu-poses.webp')
TUTOR_SCENES = ('ding.webp', 'tutor-yu-scene.webp') + tuple(
    f'tutor-{series}-{pose}.webp'
    for series in ('xue-full', 'jing')
    for pose in ('book', 'explain', 'example', 'code', 'ask', 'encourage', 'praise')
)
XUE_PORTRAITS = ('xue-front.webp', 'xue-smile.webp', 'xue-praise.webp')
EDITOR_ICONS = tuple('ui/'+name+'.svg' for name in (
    'brand', 'chevron', 'run', 'back', 'keyboard', 'target', 'check',
    'code', 'sidebar', 'focus', 'lesson', 'arrow', 'snippet',
    'picker-chevron', 'picker-check', 'picker-search'))
EXE = '.exe' if os.name == 'nt' else ''
# 从上到下按层存储符文，-1 是空位。镜面与 C 指针树共用这一份数据。
MIRROR = [0,1,1,2,3,3,2,4,-1,-1,5,5,-1,-1,4]


def page_blocks(files, normalize):
    """校验和传输使用相同的字节流。分卷在 Git 检出时各自转换换行。"""
    for file in files:
        if normalize:
            yield file.read_bytes().replace(b'\r\n', b'\n')
        else:
            with file.open('rb') as stream:
                while block := stream.read(1024*1024):
                    yield block


def classroom_files():
    """返回页面文件、传输长度和是否需要还原旧版 Git 克隆的换行。"""
    required = ('tutors.js', 'tutors.css', 'tutors.json', *TUTOR_ART, *TUTOR_SCENES, 'editor.js', 'editor.css', *EDITOR_ICONS, 'explanations.json', 'opening.js', 'dreamYouth.webp', 'dreamSteps.webp', 'lotGirls.webp', 'moonGrotto.webp', *XUE_PORTRAITS, *LAKE_FILES)
    missing = [name for name in required if not (HTML.parent/name).is_file()]
    if missing:
        raise SystemExit('游戏页面资源缺失，请从完整仓库或课程包恢复 game/'+'、game/'.join(missing)+'。')
    if not HTML_CHUNKS.is_file() and HTML.is_file():
        return [HTML], HTML.stat().st_size, False
    try:
        manifest = json.loads(HTML_CHUNKS.read_text(encoding='utf-8'))
        media_types = {'.webp': 'image/webp', '.mp3': 'audio/mpeg', '.wav': 'audio/wav'}
        assets = manifest['assets']
        if not isinstance(assets, dict) or not assets:
            raise ValueError
        for name, kind in assets.items():
            if (not isinstance(name, str)
                    or not re.fullmatch(r'(?:[A-Za-z0-9_-]+/)*[A-Za-z0-9_-]+\.(?:webp|mp3|wav)', name)
                    or kind != media_types[Path(name).suffix]
                    or not (HTML.parent/name).is_file()):
                raise ValueError
        names = manifest['files']
        parts = [name for name in names if name not in ('inn_dream.js', 'practicum.js', 'lot_draw.js', 'moon_grotto.js', 'save_slots.js', 'task_stack.js','heishan.js','intel.js','craft.js','road.js','tribe.js','leixia.js', 'classroom.part00b')]
        if (not parts or parts != [f'classroom.part{i:02d}' for i in range(len(parts))]
                or names not in (parts, parts[:1]+['inn_dream.js','practicum.js','lot_draw.js','moon_grotto.js','save_slots.js','task_stack.js','heishan.js','intel.js','craft.js','road.js','tribe.js','leixia.js','classroom.part00b']+parts[1:])):
            raise ValueError
        files = [HTML.parent/name for name in names]
        # 旧仓库拉取 .gitattributes 后，工作区中已有的 CRLF 分卷可能不会重写。
        normalize = sum(file.stat().st_size for file in files) > manifest['size']
        digest = hashlib.sha256()
        size = 0
        for block in page_blocks(files, normalize):
            digest.update(block)
            size += len(block)
        if size != manifest['size'] or digest.hexdigest() != manifest['sha256']:
            raise ValueError
        return files, size, normalize
    except (OSError, KeyError, TypeError, ValueError, json.JSONDecodeError):
        raise SystemExit('游戏页面或资源缺失、损坏。请从完整的仓库或课程包恢复 game 目录中的清单、课堂脚本、分卷和资源文件。')


LOT_COUNT = 6
EXERCISES = {
    '01': ('linked_list', '封面选章'), '02': ('linked_list', '初得宝物'),
    '03': ('linked_list', '行囊用药'), '04': ('tree', '镜纹解封'),
    '05': ('queue', '如影随形'),
    '06': ('stack', '客栈十二级'), '07': ('stack', '山路四十级'),
    '08': ('sort', '听天由命'), '09': ('graph', '赶往祭场'),
    '10': ('linked_list', '保存游戏进度'), '11': ('stack', '未了的心愿'),
    '12': ('search', '公山梦的游戏'),
    '13': ('sort', '谁在前面'), '14': ('linked_list', '并肩作战'),
    '15': ('intel', '斥候密报'),
    '16': ('memo', '往事如烟'), '17': ('tree', '神农鼎 · 照方炼药'), '18': ('road', '来时路'),
}
OPERATIONS = {'cover':'01', 'chest':'02', 'consume':'03', 'mirror':'04', 'trail':'05',
              'stairs':'06','stairs_fast':'07','shuffle':'08','grotto':'09','snapshot':'10','tasks':'11','guess':'12',
              'layers':'13','cues':'14','intel':'15','memo':'16','craft':'17','road':'18','cut':'18'}
MAX_SOURCE = 256 * 1024


class SourceConflict(Exception):
    """磁盘文件已变化，保留网页草稿并提示选择如何继续。"""

    def __init__(self, document):
        self.document = document


class SourceBusy(Exception):
    pass


def test_result(check, index, *args):
    # 各组按顺序运行，后续组依赖前面构造的状态。只统计已完整通过的组。
    with tempfile.TemporaryFile() as log:
        try:
            rc = subprocess.run([str(check), index, *args], cwd=ROOT, timeout=3,
                                stdout=log, stderr=subprocess.STDOUT).returncode
        except subprocess.TimeoutExpired:
            rc = None
        log.seek(0)
        text = log.read(16384).decode('utf-8', 'replace')
    print(text, flush=True)
    groups = re.findall(r'(?m)^  (\d+)/(\d+) ([^\r\n]+)', text)
    if not groups:
        return dict(state='error', detail='未读到测试结果，请检查启动窗口。')
    current, total, label = groups[-1]
    current, total = int(current), int(total)
    if rc == 0 and current == total and '通过 1 / 1' in text:
        return dict(state='passed', passed=total, total=total)
    state = 'timeout' if rc is None or 'TLE 超时' in text else 'failed' if rc == 1 else 'crash'
    detail = next((line.strip() for line in text.splitlines()
                   if '行未通过' in line or '期望' in line or line.startswith(('TLE ', '方法不符', '计时器'))), '')
    if rc is None:
        detail = '测试进程超过 3 秒，已终止。请检查重复计算或未结束的循环和递归。'
    return dict(state=state, passed=current-1, total=total,
                group=label.strip(), detail=detail[:400])


class Classroom:
    def __init__(self, folder, compiler_flags):
        cc = os.environ.get('CC') or shutil.which('cc') or shutil.which('gcc') or shutil.which('clang')
        if not cc:
            raise SystemExit('找不到 C 编译器。')
        self.base = [cc, *compiler_flags, '-std=c11', '-O0']
        self.folder = folder
        self.flags = dict.fromkeys(EXERCISES, False)
        self.auto_ready = False
        self.cut_ready = False
        self.build_lock = threading.Lock()
        self.game_lock = threading.Lock()

    def source_path(self, index):
        if not isinstance(index, str) or index not in EXERCISES:
            raise ValueError
        module = EXERCISES[index][0]
        path = ROOT / module / (module+'.c')
        if path.is_symlink() or path.resolve().parent != (ROOT/module).resolve():
            raise ValueError
        return path

    def document(self, index):
        path = self.source_path(index)
        raw = path.read_bytes()
        if len(raw) > MAX_SOURCE:
            raise ValueError
        return dict(exercise=index, path=path.relative_to(ROOT).as_posix(),
                    absolutePath=str(path), content=raw.decode('utf-8').replace('\r\n', '\n').replace('\r', '\n'),
                    revision=hashlib.sha256(raw).hexdigest(),
                    header=path.with_suffix('.h').read_text(encoding='utf-8'),
                    hasBackup=(ROOT/'.editor-backups'/path.parent.name/'original.c').is_file())

    def read_source(self, data):
        if not isinstance(data, dict) or set(data) != {'exercise'}:
            raise ValueError
        return self.document(data['exercise'])

    def save_source(self, data, restore=False):
        expected = {'exercise', 'revision'} if restore else {'exercise', 'revision', 'content'}
        if not isinstance(data, dict) or set(data) != expected:
            raise ValueError
        if not isinstance(data['revision'], str) or len(data['revision']) != 64:
            raise ValueError
        if not restore and (not isinstance(data['content'], str) or
                            len(data['content'].encode('utf-8')) > MAX_SOURCE or '\0' in data['content']):
            raise ValueError
        if not self.build_lock.acquire(blocking=False):
            raise SourceBusy
        try:
            current = self.document(data['exercise'])
            if current['revision'] != data['revision']:
                raise SourceConflict(current)
            path = self.source_path(data['exercise'])
            backup = ROOT/'.editor-backups'/path.parent.name
            if restore:
                raw = (backup/'original.c').read_bytes()
                # 第 10 题加入前的行囊备份没有这个入口。保留备份原件，仅在恢复副本中补上模板。
                if path.name == 'linked_list.c' and not re.search(rb'\bsave_game\s*\(', raw):
                    raw = raw.replace('09 日蚀时的声与画'.encode(), '14 并肩作战'.encode())
                    raw += ('\n/* 10 保存游戏进度 */\n'
                            'int save_game(SaveSlot *slot, const GameState *current) {\n'
                            '    /* TODO 在这里实现独立存档。 */\n    return -2;\n}\n').encode()
                if path.name == 'stack.c' and not re.search(rb'\bupdate_tasks\s*\(', raw):
                    raw += ('\n/* 11 未了的心愿 */\n'
                            'int update_tasks(TaskStack *s, int done, const int next[], int n) {\n'
                            '    /* TODO 在这里完成任务交接。 */\n    return -2;\n}\n').encode()
                if path.name == 'search.c' and not re.search(rb'\bget_hint\s*\(', raw):
                    raw += ('\n#include <stdio.h>\n/* 12 公山梦的游戏 */\n'
                            'void get_hint(const char *secret, const char *guess, char result[]) {\n'
                            "    /* TODO 将本次猜测的阳数和阴数写入 result。 */\n    result[0] = '\\0';\n}\n").encode()
                # 只迁移恢复副本。保留备份原件和仍在课程内的学生实现。
                module = path.parent.name
                allowed = {int(n) for n, (m, _) in EXERCISES.items() if m == module}
                keep = []
                for part in re.split(rb'(?m)(?=^/\* [0-9]{2} )', raw):
                    tag = re.match(rb'/\* (\d\d) ', part)
                    if tag:
                        # 旧模板中三个仍在使用的接口换过编号。
                        if module=='linked_list' and b'merge_cues(' in part:
                            part = re.sub(rb'^/\* \d\d ', b'/* 14 ', part)
                        elif module=='sort' and b'draw_order(' in part:
                            part = re.sub(rb'^/\* \d\d ', b'/* 13 ', part)
                        elif module=='tree' and re.search(rb'\bint\s+(make_plan|max_batch|auto_plan)\s*\(',part):
                            part = re.sub(rb'^/\* \d\d ', b'/* 17 ', part)
                        elif int(tag[1]) not in allowed:
                            continue
                    keep.append(part)
                raw = b''.join(keep)
                if path.name == 'tree.c':
                    template = (ROOT/'tree'/'craft_template.inc').read_bytes()
                    for block in re.split(rb'(?m)(?=^/\* 17 )', template):
                        signature = re.search(rb'\bint (\w+)\(', block)
                        if signature and not re.search(rb'\b'+signature[1]+rb'\s*\(', raw):
                            raw += b'\n'+block
            else:
                raw = data['content'].encode('utf-8')
            if hashlib.sha256(raw).hexdigest() == current['revision']:
                return current
            backup.mkdir(parents=True, exist_ok=True)
            original = backup/'original.c'
            if not original.exists():
                original.write_bytes(path.read_bytes())
            if restore:
                # 恢复前再保存当前作业，避免误操作丢失代码。
                (backup/('before-restore-'+str(time.time_ns())+'.c')).write_bytes(path.read_bytes())
            temporary = None
            try:
                with tempfile.NamedTemporaryFile(dir=path.parent, prefix='.editor-', delete=False) as stream:
                    temporary = Path(stream.name)
                    stream.write(raw)
                    stream.flush()
                    os.fsync(stream.fileno())
                temporary.chmod(path.stat().st_mode & 0o777)
                os.replace(temporary, path)
            finally:
                if temporary is not None and temporary.exists():
                    temporary.unlink()
            return self.document(data['exercise'])
        finally:
            self.build_lock.release()

    def binary(self, index):
        return self.folder/('play_'+index+EXE)

    def build(self, indices):
        module = EXERCISES[indices[0]][0]
        src = f'{module}/{module}.c'
        # 编译和链接使用相对路径，兼容 Windows 中文目录。测试与游戏共用同一个目标文件。
        def path(file):
            return str(file.relative_to(ROOT)) if ROOT in file.parents else str(file)

        def compile_c(*args):
            subprocess.run(self.base+list(args), cwd=ROOT, timeout=45, check=True,
                           stdout=subprocess.PIPE, stderr=subprocess.STDOUT)

        try:
            with tempfile.TemporaryDirectory(dir=self.folder) as tmp:
                obj = path(Path(tmp)/'student.o')
                check = Path(tmp)/('check'+EXE)
                bridge = Path(tmp)/('bridge'+EXE)
                trace = ['-DSTAIR_TRACE'] if module == 'stack' else []
                probe = ['-include', 'linked_list/save_probe.h'] if module == 'linked_list' else []
                compile_c(*probe, *(['-finstrument-functions'] if trace else []), '-c',src,'-o',obj)
                compile_c(*trace,*probe,'-DONLY='+module,'check.c',obj,f'{module}/test_{module}.c','-lm','-o',path(check))
                subprocess.run([str(check),'--probe'],cwd=ROOT,timeout=20,check=True)
                results = {}
                for index in indices:
                    print('\n练习',index,EXERCISES[index][1],src,flush=True)
                    results[index] = test_result(check, index)
                passed = [i for i in indices if results[i]['state']=='passed']
                if '17' in passed:
                    results['17']['bonus'] = test_result(check, '17', '--auto')
                if '18' in passed:
                    results['18']['bonus'] = test_result(check, '18', '--cut')
                if passed:
                    compile_c(*trace,*probe,'-DGAME_'+module,'-Ilinked_list','-Itree','-Iqueue',obj,
                              'game/native/bridge.c','-lm','-o',path(bridge))
                    subprocess.run([str(bridge),'--probe'],cwd=ROOT,timeout=20,check=True)
                    # 每题独立更新。其他题继续使用各自通过测试时的版本。
                    with self.game_lock:
                        for index in passed:
                            staged = Path(tmp)/('play_'+index+EXE)
                            shutil.copy2(bridge, staged)
                            os.replace(staged, self.binary(index))
                            self.flags[index] = True
                            if index == '18':
                                self.cut_ready = results[index]['bonus']['state']=='passed'
                            if index == '17':
                                self.auto_ready = results[index]['bonus']['state']=='passed'
                return results
        except subprocess.CalledProcessError as exc:
            output = (exc.stdout or b'').decode('utf-8', 'replace').strip()
            print(output or str(exc),flush=True)
            line = next((s for s in output.splitlines() if 'error:' in s),None)
            error = dict(state='compile',detail=(line or output or str(exc))[:500],
                         diagnostics=output[-16000:])
        except subprocess.TimeoutExpired:
            error = dict(state='error',detail='编译或启动超时，请检查启动窗口。')
        except OSError as exc:
            error = dict(state='error',detail='无法运行程序，请检查文件和目录权限。')
            print(exc,flush=True)
        return dict.fromkeys(indices,error)

    def check(self, data):
        index = data.get('exercise') if isinstance(data,dict) else None
        if (not isinstance(index,str) or index not in EXERCISES
                or set(data) not in ({'exercise'}, {'exercise', 'revision'})):
            raise ValueError
        if not self.build_lock.acquire(blocking=False):
            return dict(state='error',detail='另一个页面正在编译，请稍后再试。')
        try:
            if 'revision' in data and data['revision'] != self.document(index)['revision']:
                raise SourceConflict(self.document(index))
            result = self.build([index])[index]
            return dict(result, active=self.flags[index])
        finally:
            self.build_lock.release()

    def play(self, data):
        if not isinstance(data,dict) or not isinstance(data.get('op'),str) or data['op'] not in OPERATIONS:
            raise ValueError
        with self.game_lock:
            if data['op']=='cut' and not self.cut_ready:
                return {'locked': True}
            if data['op']=='craft' and data.get('scene')==5 and not self.auto_ready:
                return {'locked': True}
            result = execute(self.binary(OPERATIONS[data['op']]), self.flags, data)
            if data['op']=='road':
                result['canCut'] = self.cut_ready
            return result


def rows(pack):
    return [[k,pack.count(k)] for k in dict.fromkeys(pack)]


def shuffle_replay(order):
    """六支签编号互异。按从右向左固定位置的规则，最终排列唯一确定每轮交换。"""
    sticks = list(range(LOT_COUNT))
    if (not isinstance(order, list) or len(order) != LOT_COUNT
            or any(type(v) is not int for v in order) or sorted(order) != sticks):
        raise ValueError
    frames, picks = [sticks.copy()], []
    for end in range(LOT_COUNT - 1, 0, -1):
        pick = sticks.index(order[end], 0, end + 1)
        sticks[end], sticks[pick] = sticks[pick], sticks[end]
        picks.append(pick)
        frames.append(sticks.copy())
    return dict(frames=frames, picks=picks)


def grotto_search(bridge, data):
    """从游戏取得路网，校验 C 实际出队顺序，用其还原同层分支与前驱。"""
    if set(data) != {'op', 'n', 'edges', 'start', 'end'}:
        raise ValueError
    n, edges, start, end = (data[k] for k in ('n', 'edges', 'start', 'end'))
    if type(n) is not int or not 1 <= n <= 64 or not isinstance(edges, list):
        raise ValueError

    def vertex(i):
        return type(i) is int and 0 <= i < n

    if not vertex(start) or not vertex(end):
        raise ValueError
    adj = [[] for _ in range(n)]
    args = [str(bridge), 'grotto', str(n), str(start), str(end)]
    for edge in edges:
        if not isinstance(edge, list) or len(edge) != 2 or not all(map(vertex, edge)):
            raise ValueError
        a, b = edge
        if a == b or b in adj[a]:
            raise ValueError
        adj[a].append(b)
        adj[b].append(a)
        args.extend(map(str, edge))
    trace = json.loads(subprocess.run(args, cwd=ROOT, timeout=2, check=True,
                                      stdout=subprocess.PIPE).stdout)
    order, path = trace['order'], trace['path']
    if (not isinstance(order, list) or not isinstance(path, list)
            or not all(map(vertex, order + path)) or len(set(order)) != len(order)):
        raise ValueError
    rank = {v: i for i, v in enumerate(order)}
    queue, prev, depth = [start], [-1]*n, [-1]*n
    depth[start] = 0
    for i, u in enumerate(order):
        if i >= len(queue) or queue[i] != u:
            raise ValueError
        if u == end and i == len(order)-1:
            break
        for v in sorted(adj[u], key=lambda x: rank.get(x, n)):
            if depth[v] < 0:
                depth[v] = depth[u] + 1
                prev[v] = u
                queue.append(v)
    if (not order or (order[-1] != end and order != queue) or end not in order
            or len(path) != depth[end]+1 or path[0] != start or path[-1] != end
            or any(prev[v] != u for u, v in zip(path, path[1:]))):
        raise ValueError
    return dict(order=order, path=path, depth=depth, parent=prev)


def snapshot_args(record):
    if not isinstance(record, dict) or set(record) != {'state', 'pack'}:
        raise ValueError
    values, pack = record['state'], record['pack']
    if not isinstance(values, list) or len(values) != 8:
        raise ValueError
    if (any(type(v) != int or abs(v) > 2147483647 for v in values[:5])
            or any(type(v) not in (float, int) or not -4096 <= v <= 4096 for v in values[5:7])
            or type(values[7]) != int or not 0 <= values[7] <= 4294967295
            or not isinstance(pack, list) or len(pack) > 64
            or any(type(v) != int or not 0 <= v < 5 for v in pack)):
        raise ValueError
    return [*map(str, values), str(len(pack)), *map(str, pack)]


def task_batch(data):
    """一次调用重放当前剧情的交接记录。只传编号，不跨进程保存指针。"""
    events = data.get('events')
    if set(data) != {'op', 'events'} or not isinstance(events, list) or not 1 <= len(events) <= 32:
        raise ValueError
    args, stack, frames = ['tasks'], [], []
    for event in events:
        if (not isinstance(event, list) or not 1 <= len(event) <= 17
                or any(type(v) != int or not 0 <= v <= 64 for v in event)):
            raise ValueError
        done, *new = event
        if (done and (not stack or stack[-1] != done)) or 0 in new:
            raise ValueError
        if len(set(stack + new)) != len(stack) + len(new):
            raise ValueError
        if done:
            stack.pop()
        stack.extend(reversed(new))
        if len(stack) > 16:
            raise ValueError
        args.extend(map(str, [done, len(new), *new]))
        frames.append(dict(current=stack[-1] if stack else 0, tasks=stack.copy()))
    return args, frames


def memo_query(bridge, data):
    # 不从存档读取指针。每个独立进程按原始顺序重建索引，再将命中及上下文一起返回。
    records, who, chapter = data['rows'], data['speaker'], data['chapter']
    if (set(data) != {'op', 'rows', 'speaker', 'chapter', 'word'}
            or not isinstance(records, list) or len(records) > 4096
            or type(who) is not int or not -1 <= who < 128
            or type(chapter) is not int or not 0 <= chapter <= 6):
        raise ValueError

    def encode(text):
        if not isinstance(text, str) or '\0' in text:
            raise ValueError
        raw = text.encode('utf-8')
        if len(raw) > 4096:
            raise ValueError
        return str(len(raw)).encode('ascii') + b'\n' + raw

    payload = bytearray(f'{len(records)} {who} {chapter} '.encode('ascii'))
    payload.extend(encode(data['word']))
    for speaker, ch, scene, text in records:
        if (type(speaker) is not int or not 0 <= speaker < 128
                or type(ch) is not int or not 1 <= ch <= 6
                or type(scene) is not int or not 0 <= scene < 4096):
            raise ValueError
        payload.extend(f'{speaker} {ch} {scene} '.encode('ascii'))
        payload.extend(encode(text))
    result = subprocess.run([str(bridge), 'memo'], cwd=ROOT, input=bytes(payload),
                            stdout=subprocess.PIPE, timeout=2, check=True)
    hits = json.loads(result.stdout)
    # 校验学生程序返回的下标与场景边界，不让错误输出带出别的场景。
    if not isinstance(hits, list) or len(hits) > len(records):
        raise ValueError
    k = 0
    for i in reversed(range(len(records))):
        speaker, ch, scene, text = records[i]
        if (who != -1 and who != speaker) or (chapter and chapter != ch) or data['word'] not in text:
            continue
        lo = hi = i
        while lo > max(0, i-2) and records[lo-1][1:3] == [ch, scene]:
            lo -= 1
        while hi < min(len(records)-1, i+2) and records[hi+1][1:3] == [ch, scene]:
            hi += 1
        if k >= len(hits) or hits[k] != [i, lo, hi] or any(type(v) is not int for v in hits[k]):
            raise ValueError
        k += 1
    if k != len(hits):
        raise ValueError
    return hits


def craft_trial(bridge, data):
    """只允许课堂预设的教学情境。按返回顺序验算，独立工序可以互换。"""
    scene = data.get('scene')
    if set(data) != {'op', 'scene'} or type(scene) is not int or scene not in range(6):
        raise ValueError
    raw = subprocess.run([str(bridge), 'craft', str(scene)], cwd=ROOT,
                         timeout=2, check=True, stdout=subprocess.PIPE)
    result = json.loads(raw.stdout)
    if scene == 5:
        if (result.get('ok') != 1 or result.get('trial') != 1 or result.get('blocked') != 0
                or result.get('rules') not in ([1, 2, 3], [2, 1, 3])):
            raise ValueError
        return result
    target_count = 2 if scene == 4 else 1
    def items(key):
        rows = result[key]
        if any(type(k) is not int or not 1 <= k <= 11 or type(n) is not int or n < 1
               for k, n in rows) or len(dict(rows)) != len(rows):
            raise ValueError
        return dict(rows)
    used, steps, missing, bag = map(items, ('consume', 'steps', 'missing', 'inventory'))
    if scene == 1:
        if result['ok'] != 0 or used or steps or missing != {9: 2, 10: 2}:
            raise ValueError
        return result
    if result['ok'] != 1 or missing or steps.get(1) != target_count or 1 in used:
        raise ValueError
    available = used.copy()
    if any(n > bag.get(k, 0) for k, n in used.items()):
        raise ValueError
    for item, count in steps.items():
        cost = [(m, n) for product, m, n in result['recipes'] if product == item]
        if not cost or used.get(item, 0) != bag.get(item, 0):
            raise ValueError
        for material, n in cost:
            available[material] = available.get(material, 0) - n * count
            if available[material] < 0:
                raise ValueError
        available[item] = available.get(item, 0) + count
    if {k: n for k, n in available.items() if n} != {1: target_count}:
        raise ValueError
    return result


def road_report(bridge, data):
    # 从浏览器只接收编号、时长和计数。对白原文不需要传给学生程序。
    events, tasks = data['events'], data['tasks']
    if (set(data) != {'op','events','tasks'} or not isinstance(events,list)
            or len(events)>8192 or not isinstance(tasks,list) or len(tasks)!=18):
        raise ValueError
    places, people, ranked = {}, {}, []
    prev = None
    for i,row in enumerate(events):
        if not isinstance(row,list) or len(row)!=6 or any(type(v)!=int for v in row):
            raise ValueError
        ch,loc,who,stay,weight,seconds = row
        if not (1<=ch<=6 and 0<=loc<256 and -1<=who<128 and -1<=stay<=200000):
            raise ValueError
        place = places.setdefault(loc,[loc,0,0])
        place[1] += int(prev!=loc)
        prev = loc
        place[2] = -1 if min(stay,place[2])<0 else place[2]+stay
        if who==-1:
            if weight or seconds:
                raise ValueError
            continue
        if not (1<=weight<=100 and 1<=seconds<=12):
            raise ValueError
        actor = people.setdefault(who,[who,0,i,i])
        actor[1] += 1
        actor[3] = i
        ranked.append(i)
    for task in tasks:
        if (not isinstance(task,list) or len(task)!=3 or any(type(v)!=int for v in task)
                or task[0] not in (0,1) or not 0<=task[2]<=task[1]<=1000000):
            raise ValueError
    ranked.sort(key=lambda i:-events[i][4])
    leaders = {}
    for i in ranked:
        leaders.setdefault(events[i][0],i)
    chosen = set(leaders.values())
    for i in ranked:
        if len(chosen)>=12:
            break
        chosen.add(i)
    clips = sorted(chosen)
    runs = [r[1] for r in tasks]
    study = [sum(r[0] for r in tasks),sum(runs),sum(r[2]==1 for r in tasks),
             runs.index(max(runs))+1 if any(runs) else 0]
    payload = '\n'.join(' '.join(map(str,row)) for row in [[len(events)],*events,*tasks])+'\n'
    raw = subprocess.run([str(bridge), data['op']],cwd=ROOT,input=payload.encode(),
                         stdout=subprocess.PIPE,timeout=2,check=True).stdout
    report = json.loads(raw)
    if data['op']=='cut':
        # 最多 12 个候选，独立枚举以接受同分的不同最优解。
        ids = report['clips']
        def value(seq):
            if (sum(events[i][5] for i in seq)>90 or
                    {events[i][0] for i in seq}!=set(leaders)):
                return -1
            return sum(events[i][4] for i in seq)
        if (not isinstance(ids,list) or any(type(i)!=int or i not in chosen for i in ids)
                or ids!=sorted(set(ids)) or value(ids)!=max(
                    value([i for j,i in enumerate(clips) if mask & (1<<j)])
                    for mask in range(1<<len(clips)))):
            raise ValueError
        clips = ids
    expected = dict(places=list(places.values()),people=[people[k] for k in sorted(people)],
                    clips=clips,study=study)
    if json.dumps(report,sort_keys=True)!=json.dumps(expected,sort_keys=True):
        raise ValueError
    return report


def execute(bridge, flags, data):
    if not isinstance(data,dict):
        raise ValueError
    if data.get('op') in ('road','cut') and flags.get('18'):
        return road_report(bridge, data)
    if data.get('op') == 'memo' and flags.get('16'):
        return memo_query(bridge, data)
    if data.get('op') == 'craft' and flags.get('17'):
        return craft_trial(bridge, data)
    if data.get('op') == 'grotto' and flags.get('09'):
        return grotto_search(bridge, data)
    if data.get('op') == 'layers' and flags.get('13'):
        frames = data.get('frames')
        if (set(data) != {'op', 'frames'} or not isinstance(frames, list) or not 1 <= len(frames) <= 32
                or any(not isinstance(y, list) or len(y) != 3 or
                       any(type(v) != int or not 0 <= v <= 720 for v in y) for y in frames)):
            raise ValueError
        args = ['layers', *(str(v) for y in frames for v in y)]
        expected = [sorted(range(3), key=y.__getitem__) for y in frames]
    elif data.get('op') == 'cues' and flags.get('14'):
        a, s = data.get('action'), data.get('sound')
        if (set(data) != {'op', 'action', 'sound'} or
                any(not isinstance(seq, list) or len(seq) > 128
                    or any(type(t) != int or not 0 <= t <= 60000 for t in seq)
                    or seq != sorted(seq) for seq in (a, s))):
            raise ValueError
        ticks = a + s
        args = ['cues', str(len(a)), *map(str, ticks)]
        expected = sorted(range(len(ticks)), key=ticks.__getitem__)
    elif data.get('op') == 'intel' and flags.get('15'):
        # 神农鼎、船舶和查无此词的斥候均在第 4 桶。只接受有限的数字参数。
        entries = data.get('entries')
        if set(data) != {'op', 'entries'} or not isinstance(entries, list) or not 1 <= len(entries) <= 32:
            raise ValueError
        args, expected, chain, lists = ['intel'], [], [], [[], [], []]
        for pair in entries:
            if (not isinstance(pair, list) or len(pair) != 2 or any(type(v) != int for v in pair)
                    or pair[0] not in (0, 1) or not 1 <= pair[1] <= 999):
                raise ValueError
            word, report = pair
            args.extend(map(str, pair))
            if word not in chain:
                chain.insert(0, word)
            added = int(report not in lists[word])
            if added:
                lists[word].append(report)
            expected.append(dict(bucket=4, added=added, chain=chain.copy(), lists=[ids.copy() for ids in lists]))
    elif data.get('op') == 'guess' and flags.get('12'):
        if set(data) != {'op', 'secret', 'guess'}:
            raise ValueError
        secret, guess = data['secret'], data['guess']
        if any(not isinstance(s, str) or not re.fullmatch(r'[0-9]{4}', s) for s in (secret, guess)):
            raise ValueError
        args = ['guess', secret, guess]
        # 校验本局结果。只让通过校验的 C 输出进入猜数记录。
        exact = sum(a == b for a, b in zip(secret, guess))
        common = sum(min(secret.count(d), guess.count(d)) for d in '0123456789')
        expected = dict(yang=exact, yin=common-exact)
    elif data.get('op') == 'tasks' and flags.get('11'):
        args, expected = task_batch(data)
    elif data.get('op') == 'snapshot' and flags.get('10'):
        index, state = data['index'], data['current']
        if type(index) != int or not 0 <= index < 5:
            raise ValueError
        args = ['snapshot', str(index), *snapshot_args(state)]
        if data.get('old') is not None:
            args += snapshot_args(data['old'])
        expected = dict(state=state['state'], items=rows(state['pack']))
    elif data.get('op') == 'shuffle' and flags.get('08'):
        if set(data) != {'op'}:
            raise ValueError
        # 只传一个种子，避免同一秒内启动多个 C 进程时重复使用相同的时间戳。
        args = ['shuffle', str(secrets.randbits(32))]
    elif data.get('op') in ('stairs','stairs_fast'):
        op = data['op']
        if set(data) != {'op'} or not flags.get(OPERATIONS[op]):
            raise ValueError
        args = [op]
        expected = {'ways':233 if op == 'stairs' else 165580141}
    elif data.get('op') == 'trail' and flags.get('05'):
        front,keep = data['front'],data['keep']
        points,added = data['points'],data['added']
        if any(type(k)!=int or not 0<=k<64 for k in (front,keep)):
            raise ValueError
        if not isinstance(points,list) or not isinstance(added,list) or len(points)+len(added)>64:
            raise ValueError
        path = points+added
        if any(not isinstance(p,list) or len(p)!=2 or
               any(type(v)!=int or not 0<=v<=limit for v,limit in zip(p,(1280,720))) for p in path):
            raise ValueError
        cut = max(0,len(path)-keep)
        args = ['trail',str(front),str(len(points)),str(keep),*(str(v) for p in path for v in p)]
        expected = dict(front=(front+cut)%64,rear=(front+len(path))%64,
                        taken=path[:cut],points=path[cut:])
    elif data.get('op') == 'mirror' and flags['04']:
        args = ['mirror',*map(str,MIRROR)]
        expected = {'symmetric':True,'marks':MIRROR}
    elif data.get('op') == 'cover' and flags['01']:
        cur, delta = data['current'],data['delta']
        if type(cur)!=int or not 0<=cur<4 or type(delta)!=int or delta not in (-1,1):
            raise ValueError
        args = ['cover',str(cur),str(delta)]
        expected = {'selected':(cur+delta)%4,'links':[[3,1],[0,2],[1,3],[2,0]]}
    elif data.get('op') in ('chest', 'consume'):
        consume = data['op']=='consume'
        if not flags['03' if consume else '02']:
            raise ValueError
        item,pack = data['item'],data['pack']
        if type(item)!=int or item not in range(1,5) or not isinstance(pack,list) or len(pack)>64:
            raise ValueError
        if any(type(k)!=int or not 0<=k<5 for k in pack):
            raise ValueError
        if consume and (item!=4 or item not in pack):
            raise ValueError
        args = [data['op'],str(item),*map(str,pack)]
        before = rows(pack)
        after = ([[k,n-(k==item)] for k,n in before if k!=item or n>1]
                 if consume else rows(pack+[item]))
        expected = {'before':before,'after':after}
    else:
        raise ValueError
    result = subprocess.run([str(bridge),*args],cwd=ROOT,timeout=2,check=True,stdout=subprocess.PIPE)
    actual = json.loads(result.stdout)
    if data['op'] == 'shuffle':
        return shuffle_replay(actual)
    if actual!=expected:
        raise ValueError
    return actual


def media_range(header, size):
    """解析本地 MP4 的单段字节范围，支持从末尾取数。"""
    if size <= 0:
        raise ValueError
    if header is None:
        return 0, size-1
    match = re.fullmatch(r'bytes=(\d*)-(\d*)', header)
    if not match or not any(match.groups()):
        raise ValueError
    first, last = match.groups()
    if first:
        start = int(first)
        end = min(int(last), size-1) if last else size-1
    else:
        suffix = int(last)
        if suffix <= 0:
            raise ValueError
        start, end = max(0, size-suffix), size-1
    if not 0 <= start <= end < size:
        raise ValueError
    return start, end


def serve(course, headless):
    flags = course.flags
    classroom_parts, classroom_size, normalize = classroom_files()
    assets = json.loads(HTML_CHUNKS.read_text(encoding='utf-8'))['assets'] if HTML_CHUNKS.is_file() else {}
    explanations = json.loads((HTML.parent/'explanations.json').read_text(encoding='utf-8'))
    tutorials = json.loads((HTML.parent/'tutors.json').read_text(encoding='utf-8'))
    # 同一解压目录复用端口，保持浏览器存档。重新运行脚本后旧进程退出。
    port = 18000 + zlib.crc32(str(ROOT).encode())%20000
    origin = 'http://127.0.0.1:'+str(port)
    token = secrets.token_hex(16)
    prefix = '/'+token+'/'
    marker = ROOT/'.game-session'
    marker.write_text(token,encoding='ascii')

    class Handler(BaseHTTPRequestHandler):
        def log_message(self,*args):
            pass

        def reply(self, kind, payload, status=200):
            self.send_response(status)
            self.send_header('Content-Type',kind if kind.startswith(('image/', 'audio/')) else kind+'; charset=utf-8')
            self.send_header('Cache-Control','no-store')
            self.send_header('Referrer-Policy','no-referrer')
            self.send_header('X-Frame-Options','DENY')
            self.send_header('Content-Length',str(classroom_size if payload is None else len(payload)))
            self.end_headers()
            if payload is None:
                for block in page_blocks(classroom_parts, normalize):
                    self.wfile.write(block)
            else:
                self.wfile.write(payload)

        def reply_movie(self, head=False):
            path = ROOT/'game'/OPENING_MOVIE
            try:
                stream = path.open('rb')
            except OSError:
                return self.send_error(404)
            with stream:
                size = os.fstat(stream.fileno()).st_size
                header = self.headers.get('Range')
                try:
                    start, end = media_range(header, size)
                except ValueError:
                    self.send_response(416)
                    self.send_header('Content-Range',f'bytes */{size}')
                    self.send_header('Content-Length','0')
                    return self.end_headers()
                self.send_response(206 if header is not None else 200)
                self.send_header('Content-Type','video/mp4')
                self.send_header('Content-Length',str(end-start+1))
                self.send_header('Accept-Ranges','bytes')
                self.send_header('Cache-Control','no-store')
                self.send_header('Referrer-Policy','no-referrer')
                self.send_header('X-Frame-Options','DENY')
                if header is not None:
                    self.send_header('Content-Range',f'bytes {start}-{end}/{size}')
                self.end_headers()
                if head:
                    return
                stream.seek(start)
                remaining = end-start+1
                try:
                    while remaining:
                        block = stream.read(min(1024*1024,remaining))
                        if not block:
                            break
                        self.wfile.write(block)
                        remaining -= len(block)
                except (BrokenPipeError, ConnectionResetError):
                    pass  # 跳过动画时，浏览器会取消尚未读完的请求。

        def do_HEAD(self):
            if self.headers.get('Host')!='127.0.0.1:'+str(port):
                return self.send_error(403)
            if self.path==prefix+OPENING_MOVIE:
                return self.reply_movie(head=True)
            self.send_error(404)

        def do_GET(self):
            if self.headers.get('Host')!='127.0.0.1:'+str(port):
                return self.send_error(403)
            if self.path==prefix:
                self.reply('text/html',None)
            elif self.path==prefix+'status.js':
                movie = OPENING_MOVIE if (ROOT/'game'/OPENING_MOVIE).is_file() else None
                self.reply('text/javascript',('window.courseFlags='+json.dumps(flags)+
                          ';window.courseMirror='+json.dumps(MIRROR)+
                          ';window.courseOpeningMovie='+json.dumps(movie)+';').encode())
            elif self.path==prefix+OPENING_MOVIE:
                self.reply_movie()
            elif self.path.startswith(prefix) and self.path[len(prefix):] in EDITOR_ICONS:
                self.reply('image/svg+xml', (HTML.parent/self.path[len(prefix):]).read_bytes())
            elif self.path.startswith(prefix) and self.path[len(prefix):] in assets:
                name = self.path[len(prefix):]
                self.reply(assets[name], (HTML.parent/name).read_bytes())
            elif self.path in (prefix+'editor.js', prefix+'editor.css', prefix+'tutors.js', prefix+'tutors.css', prefix+'opening.js'):
                name = self.path.removeprefix(prefix)
                self.reply('text/javascript' if name.endswith('.js') else 'text/css',
                           (ROOT/'game'/name).read_bytes())
            else:
                self.send_error(404)

        def do_POST(self):
            if (self.path not in tuple(prefix+p for p in ('run','check','source','save','restore')) or self.headers.get('Origin')!=origin
                    or self.headers.get('Host')!='127.0.0.1:'+str(port)
                    or self.headers.get('Content-Type')!='application/json'):
                return self.send_error(403)
            try:
                n = int(self.headers.get('Content-Length','0'))
                limit = MAX_SOURCE*6 + 4096 if self.path==prefix+'save' else 2048
                if self.path == prefix+'run':
                    limit = 1024 * 1024
                if not 0<n<=limit:
                    raise ValueError
                data = json.loads(self.rfile.read(n))
                action = self.path.removeprefix(prefix)
                if action == 'run' and n > 2048 and (not isinstance(data, dict) or data.get('op') not in ('memo','road','cut')):
                    raise ValueError
                if action == 'source':
                    output = course.read_source(data)
                    output['explanation'] = explanations.get(output['exercise'])
                    output['tutorial'] = tutorials.get(output['exercise'], [])
                elif action in ('save','restore'):
                    output = course.save_source(data, restore=action=='restore')
                else:
                    output = course.check(data) if action=='check' else course.play(data)
            except SourceConflict as conflict:
                return self.reply('application/json', json.dumps(dict(
                    state='conflict', detail='本地文件已被其他页面或编辑器修改，请先处理版本冲突。',
                    document=conflict.document)).encode(), 409)
            except SourceBusy:
                return self.reply('application/json', json.dumps(dict(
                    state='busy', detail='正在编译或保存，请稍后重试。')).encode(), 423)
            except (ValueError,KeyError,TypeError,OSError,subprocess.SubprocessError):
                return self.send_error(422)
            self.reply('application/json',json.dumps(output).encode())

    for retry in range(30):
        try:
            server = ThreadingHTTPServer(('127.0.0.1',port),Handler)
            break
        except OSError:
            if retry==29:
                raise
            time.sleep(.1)
    with server:
        server.timeout=.3
        if not all(flags.values()):
            print('未通过的练习可以在游戏中按 K 查看要求。')
        print('\n游戏已启动。请保留此窗口，结束时按 Ctrl+C。\n'+origin+prefix,flush=True)
        if not headless:
            webbrowser.open(origin+prefix)
        try:
            while marker.read_text(encoding='ascii')==token:
                server.handle_request()
        finally:
            if marker.exists() and marker.read_text(encoding='ascii')==token:
                marker.unlink()


def main(compiler_flags=()):
    parser=argparse.ArgumentParser()
    parser.add_argument('--test',action='store_true')
    parser.add_argument('--no-browser',action='store_true')
    args=parser.parse_args()
    with tempfile.TemporaryDirectory() as folder:
        course = Classroom(Path(folder),compiler_flags)
        print('正在编译链表、二叉树、队列、楼梯、洗牌、洞窟寻路、存档、任务栈、密报哈希表、对白检索和来时路等练习…',flush=True)
        for module in dict.fromkeys(m for m,_ in EXERCISES.values()):
            course.build([i for i,(m,_) in EXERCISES.items() if m==module])
        if args.test:
            return int(not all(course.flags.values()))
        serve(course,args.no_browser)
    return 0


if __name__=='__main__':
    try:
        sys.exit(main())
    except KeyboardInterrupt:
        print('游戏服务已结束。')
    except (OSError,subprocess.CalledProcessError) as error:
        print('启动失败。请检查编译报错、目录写权限或本机端口。',error)
        sys.exit(2)
