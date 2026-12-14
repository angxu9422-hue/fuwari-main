const bar = document.getElementById("reading-progress");
let frame = 0;
let article: HTMLElement | null = null;

function update() {
    frame = 0;
    if (!bar || !article) return;
    const end = article.getBoundingClientRect().bottom + window.scrollY;
    const fraction = window.scrollY / Math.max(1, end - window.innerHeight);
    bar.style.transform = "scaleX(" + Math.min(1, Math.max(0, fraction)) + ")";
}

function schedule() {
    if (article && !frame) frame = requestAnimationFrame(update);
}

const resize = new ResizeObserver(schedule);
function sync() {
    resize.disconnect();
    article = document.querySelector("#post-container .markdown-content");
    if (bar) bar.style.transform = "scaleX(0)";
    if (article) {
        resize.observe(article);
        schedule();
    }
}

sync();
window.addEventListener("scroll", schedule, { passive: true });
window.addEventListener("resize", schedule);
document.addEventListener("swup:content:replace", sync);
