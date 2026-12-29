/* 一次提交整份行记。以字节长度定界，保留原文中的空格、引号和换行。
   stdin 传输 UTF-8，避开 Windows 的命令行长度和控制台编码限制。 */
#include "../../memo/memo.h"
#ifdef _WIN32
#include <fcntl.h>
#include <io.h>
#endif

static int memo_read(char *dst, int n) {
    if (n < 0 || n > 4096 || getchar() != '\n') return 0;
    if (fread(dst, 1, (size_t)n, stdin) != (size_t)n) return 0;
    dst[n] = '\0';
    return 1;
}

static int memo_query(void) {
#ifdef _WIN32
    if (_setmode(_fileno(stdin), _O_BINARY) == -1) return 2;
#endif
    static Memo book;
    static int ids[MEMO_CAP];
    static char texts[1024*1024+1];
    char word[4097];
    int count, who, chapter, n, status = 2;
    if (scanf("%d%d%d%d", &count, &who, &chapter, &n) != 4 ||
        count < 0 || count > MEMO_CAP || !memo_read(word, n)) return 2;
    size_t offset = 0;
    for (int i = 0; i < count; ++i) {
        Dialogue d;
        if (scanf("%d%d%d%d", &d.speaker, &d.chapter, &d.scene, &n) != 4 ||
            n < 0 || offset + n >= sizeof texts || !memo_read(texts+offset, n)) goto done;
        d.text = texts+offset;
        offset += n+1;
        if (memo_append(&book, d) != 1) goto done;
    }
    int found = memo_find(&book, who, chapter, word, ids);
    if (found < 0 || found > count) goto done;
    putchar('[');
    for (int i = 0; i < found; ++i) {
        int id = ids[i], range[2] = {-1,-1};
        if (id < 0 || id >= count) goto done;
        memo_context(&book, id, range);
        printf("%s[%d,%d,%d]", i ? "," : "", id, range[0], range[1]);
    }
    puts("]");
    status = 0;
done:
    memo_clear(&book);
    return status;
}
