// Insert the public Hugging Face dataset or shared Drive URL here when ready.
const datasetURL = "";
const $ = selector => document.querySelector(selector);
const scenes = [
  ["sports","Sports balls"],["weights","Kettlebell"],["tools","Power tools"],
  ["crane","Construction site"],["fruit","Fruit"]
];
let scene=0, dark=false;
function loadScene() {
  const [key,name]=scenes[scene];
  $("#reference").src="assets/"+key+(dark?"-dark.jpg":"-light.jpg");
  $("#reference").alt=(dark?"Low-light":"Normal-light")+" photograph of "+name.toLowerCase();
  $("#truth").src="assets/"+key+"-mask.jpg";
  $("#leftLabel").textContent=dark?"Low light":"Normal light";
  $("#sceneName").textContent="LOVS   /   0"+(scene+1)+"   "+name;
  $("#light").setAttribute("aria-pressed",String(dark));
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
$("#light").onclick=()=>{dark=!dark;loadScene()};
const slider=$(".compare input");
function update(){
  $(".compare").style.setProperty("--pos",slider.value+"%");
  slider.setAttribute("aria-valuetext",slider.value+"% photograph");
}
slider.oninput=update;
loadScene(); update();
function results(selected){
  const gallery=$("#predictions");
  gallery.replaceChildren();
  document.querySelectorAll("[data-example]").forEach(b=>b.setAttribute("aria-pressed",String(b===selected)));
  for(const [key,title] of [["input","Low-light RGB"],["base","OpenWorldSAM"],["owl","+ OWL-Net"],["gt","Ground truth"]]){
    const fig=document.createElement("figure"),img=new Image(),caption=document.createElement("figcaption");
    img.alt=selected.textContent+" · "+title;
    img.loading="lazy";
    img.src="assets/"+selected.dataset.example+"-"+key+".jpg";
    caption.textContent=title;
    fig.append(img,caption);gallery.append(fig);
  }
}
document.querySelectorAll("[data-example]").forEach(b=>b.onclick=()=>results(b));
results($("[data-example]"));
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
