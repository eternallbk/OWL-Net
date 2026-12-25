// Insert the public Hugging Face dataset or shared Drive URL here when ready.
const datasetURL = "";
const $ = selector => document.querySelector(selector);
const scenes = [
  ["sports","Sports balls"],["weights","Kettlebell"],["tools","Power tools"],
  ["crane","Construction site"],["fruit","Fruit"]
];
let scene=0, dark=true;
function loadScene() {
  const [key,name]=scenes[scene];
  $("#reference").src="assets/"+key+(dark?"-dark.jpg":"-light.jpg");
  $("#reference").alt=(dark?"Low-light":"Normal-light")+" photograph of "+name.toLowerCase();
  $("#truth").src="assets/"+key+"-mask.jpg";
  $("#leftLabel").textContent=dark?"Low light":"Normal light";
  $("#light").classList.toggle("normal", !dark);
  document.querySelectorAll("[data-mode]").forEach(b=>b.setAttribute("aria-pressed", String((b.dataset.mode==="dark")===dark)));
  Array.from($("#scenes").children).forEach((button,i)=>button.setAttribute("aria-pressed",String(i===scene)));
}
scenes.forEach(([key,name],i)=>{
  const btn=document.createElement("button");
  btn.setAttribute("aria-label","Show "+name);
  btn.title=name;
  btn.innerHTML='<img src="assets/'+key+'-light.jpg" alt="">';
  btn.onclick=()=>{scene=i;loadScene()};
  $("#scenes").append(btn);
});
document.querySelectorAll("[data-mode]").forEach(b=>b.onclick=()=>{
  dark=b.dataset.mode==="dark";
  loadScene();
});
const slider=$(".compare input");
function update(){
  $(".compare").style.setProperty("--pos",slider.value+"%");
  slider.setAttribute("aria-valuetext",slider.value+"% photograph");
}
slider.oninput=update;
loadScene(); update();
const motion = matchMedia("(prefers-reduced-motion: reduce)");
function showcase(root, scenes, columns) {
  const grid = document.createElement("div");
  grid.className = "frames";
  const panels = columns.map(([suffix, label]) => {
    const fig = document.createElement("figure");
    const caption = document.createElement("figcaption");
    caption.textContent = label;
    const stack = document.createElement("div");
    stack.className = "stack";
    const pictures = scenes.map(([key, description]) => {
      const img = new Image();
      img.alt = description + " · " + label;
      img.src = "assets/" + key + "-" + suffix + ".jpg";
      img.loading = "lazy";
      stack.append(img);
      return img;
    });
    fig.append(stack, caption);
    grid.append(fig);
    return pictures;
  });
  const controls = document.createElement("div");
  controls.className = "controls";
  controls.innerHTML = `
    <div class="progress" aria-hidden="true">${"<i></i>".repeat(scenes.length)}</div>
    <button aria-label="Previous example"><svg viewBox="0 0 24 24"><path d="m14 6-6 6 6 6"/></svg></button>
    <button class="toggle"><svg viewBox="0 0 24 24"><path/></svg></button>
    <button aria-label="Next example"><svg viewBox="0 0 24 24"><path d="m10 6 6 6-6 6"/></svg></button>`;
  const [prev, pause, next] = controls.querySelectorAll("button");
  root.append(grid, controls);
  let index = 0, active = false, timer, paused = motion.matches;
  function schedule() {
    clearTimeout(timer);
    pause.setAttribute("aria-label", paused ? "Play slideshow" : "Pause slideshow");
    pause.querySelector("path").setAttribute("d", paused ? "M7 4v16l13-8Z" : "M6 5h4v14H6zM14 5h4v14h-4z");
    if (active && !paused && !document.hidden) {
      timer = setTimeout(() => show(index + 1), 5200);
    }
  }
  function show(i) {
    index = (i + scenes.length) % scenes.length;
    panels.forEach(panel => panel.forEach((img, j) => {
      img.setAttribute("aria-hidden", String(index !== j));
    }));
    controls.querySelectorAll("i").forEach((mark, j) => mark.classList.toggle("selected", index === j));
    schedule();
  }
  prev.onclick = () => show(index - 1);
  next.onclick = () => show(index + 1);
  pause.onclick = () => { paused = !paused; schedule(); };
  motion.addEventListener("change", () => { paused = motion.matches; schedule(); });
  document.addEventListener("visibilitychange", schedule);
  new IntersectionObserver(([entry]) => {
    active = entry.intersectionRatio >= 0.25;
    schedule();
  }, {threshold: [0, 0.25]}).observe(root);
  show(0);
}
showcase($("#predictions"),
  [["panels","Water heaters"], ["fence","Construction site"], ["sink","Sink"]],
  [["input","Low-light RGB"], ["base","OpenWorldSAM"], ["owl","+ OWL-Net"], ["gt","Ground truth"]]);
showcase($("#samples"),
  [["roadwork","Roadwork barriers"], ["cart","Cleaning cart"], ["gym","Gym equipment"], ["gate","Retractable gate"]],
  [["light","Normal-light RGB"], ["dark","Low-light RGB"], ["raw","Low-light RAW (visualized)"], ["mask","Ground truth"]]);
if(datasetURL){
  $("#download").href=datasetURL;
  $("#download").hidden=false;
  $("#release").textContent="Download the LOVS dataset and review its terms of use.";
}
$("#copy").onclick=async()=>{
  try{
    await navigator.clipboard.writeText($("#bib").textContent);
    $("#copy span").textContent="Copied!";
  }catch{
    const range=document.createRange();
    range.selectNodeContents($("#bib"));
    const selection=window.getSelection();
    selection.removeAllRanges();selection.addRange(range);
    $("#copy span").textContent="Press Ctrl/Cmd + C";
  }
  setTimeout(()=>$("#copy span").textContent="Copy BibTeX",2300);
};
