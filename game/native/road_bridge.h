#include "../../road/road.h"

static int road_report(int cut) {
    static Event events[ROAD_MAX];
    int n, ids[CLIPS]={0};
    if (scanf("%d",&n)!=1 || n<0 || n>ROAD_MAX) return 1;
    Event *head=NULL;
    for (int i=0;i<n;i++) {
        Event *p=events+i;
        if (scanf("%d%d%d%d%d%d",&p->chapter,&p->place,&p->actor,
                  &p->stay,&p->weight,&p->seconds)!=6) return 1;
        p->id=i; p->next=head; head=p;
    }
    Practice tasks[TASKS];
    for (int i=0;i<TASKS;i++)
        if (scanf("%d%d%d",&tasks[i].passed,&tasks[i].runs,&tasks[i].firstWin)!=3) return 1;
    head=road_reverse(head);
    Event *p=head;
    for (int i=0;i<n;i++,p=p->next) if (p!=events+i || p->id!=i) return 1;
    if (p) return 1;
    Summary s={0};
    Study r={0};
    road_summary(head,&s);
    road_study(tasks,&r);
    int k=road_pick(head,ids);
    if (s.size<0 || s.size>PLACES || k<0 || k>CLIPS) return 1;
    if (cut) {
        Event clips[CLIPS];
        for (int i=0;i<k;i++) {
            if (ids[i]<0 || ids[i]>=n) return 1;
            clips[i]=events[ids[i]];
            clips[i].next=NULL;
        }
        k=road_cut(clips,k,90,ids);
        if (k<0 || k>CLIPS) return 1;
    }
    printf("{\"places\":[");
    for (int i=0;i<s.size;i++) {
        int loc=s.order[i];
        if (loc<0 || loc>=PLACES) return 1;
        printf("%s[%d,%d,%d]",i?",":"",loc,s.visits[loc],s.time[loc]);
    }
    printf("],\"people\":[");
    int seen=0;
    for (int i=0;i<PEOPLE;i++) if (s.count[i])
        printf("%s[%d,%d,%d,%d]",seen++?",":"",i,s.count[i],s.first[i],s.last[i]);
    printf("],\"clips\":[");
    for (int i=0;i<k;i++) printf("%s%d",i?",":"",ids[i]);
    printf("],\"study\":[%d,%d,%d,%d]}\n",r.passed,r.runs,r.once,r.most);
    return 0;
}
