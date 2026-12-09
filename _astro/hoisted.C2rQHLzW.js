import"./hoisted.DZ_0zI-c.js";import"./ViewTransitions.astro_astro_type_script_index_0_lang.BScVxmeO.js";function x(){const o=document.getElementById("exp-kp"),d=document.getElementById("exp-ki"),a=document.getElementById("exp-kd"),u=document.getElementById("exp-kp-val"),m=document.getElementById("exp-ki-val"),f=document.getElementById("exp-kd-val"),e=document.getElementById("tab-cpp"),n=document.getElementById("tab-py"),i=document.getElementById("exp-code-output");let p="cpp";function t(){if(!o||!d||!a||!i)return;const c=parseFloat(o.value),l=parseFloat(d.value),s=parseFloat(a.value);u&&(u.textContent=c.toFixed(1)),m&&(m.textContent=l.toFixed(1)),f&&(f.textContent=s.toFixed(2)),p==="cpp"?i.textContent=`// PID Controller Config
typedef struct {
    float kp = ${c.toFixed(2)}f;
    float ki = ${l.toFixed(2)}f;
    float kd = ${s.toFixed(2)}f;
    float out_max = 100.0f;
} PID_Config_t;

PID_Config_t pid_cfg;`:i.textContent=`# PID Controller Config
pid_config = {
    "kp": ${c.toFixed(2)},
    "ki": ${l.toFixed(2)},
    "kd": ${s.toFixed(2)},
    "out_max": 100.0
}`}e?.addEventListener("click",()=>{p="cpp",e.className="tab tab-active",n&&(n.className="tab"),t()}),n?.addEventListener("click",()=>{p="py",n.className="tab tab-active",e&&(e.className="tab"),t()}),o?.addEventListener("input",t),d?.addEventListener("input",t),a?.addEventListener("input",t),t()}document.addEventListener("astro:page-load",x);
