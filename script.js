function showPage(id){
  document.querySelectorAll(".page").forEach(p=>p.style.display="none");
  document.getElementById(id).style.display="block";
  window.scrollTo(0,0);
}
// Simulator live calc - 10% flat like before
const simAmount=document.getElementById("simAmount");
const simPeriod=document.getElementById("simPeriod");
function updateSim(){
  const amt=Number(simAmount.value), per=Number(simPeriod.value);
  document.getElementById("simAmountText").textContent="ZMW "+amt.toLocaleString();
  document.getElementById("simPeriodText").textContent=per+" months";
  const total=amt+(amt*10/100);
  document.getElementById("monthlyText").textContent="ZMW "+(total/per).toFixed(2);
  document.getElementById("loanAmount").value=amt;
  document.getElementById("loanDuration").value=per;
}
simAmount.addEventListener("input",updateSim);
simPeriod.addEventListener("input",updateSim);
updateSim();

function goStep2(){
  if(!document.getElementById("loanPurpose").value){alert("Please enter loan purpose");return;}
  showPage("step2Page");
}
function goStep3(){
  if(!document.getElementById("firstName").value||!document.getElementById("lastName").value){alert("Enter first and last name");return;}
  const ph=document.getElementById("phone").value.replace(/[\s-]/g,"");
  if(!(ph.length===9||ph.length===10)){alert("Enter valid Zambia number e.g. 977123456");return;}
  document.getElementById("sumAmount").textContent="ZMW "+Number(document.getElementById("loanAmount").value).toLocaleString();
  document.getElementById("sumDuration").textContent=document.getElementById("loanDuration").value+" Months";
  document.getElementById("sumPurpose").textContent=document.getElementById("loanPurpose").value;
  document.getElementById("sumName").textContent=document.getElementById("firstName").value+" "+document.getElementById("lastName").value;
  showPage("step3Page");
}

document.getElementById("submitBtn").addEventListener("click", async()=>{
  const result=document.getElementById("inquiryResult");
  let phone=document.getElementById("phone").value.trim();
  if(phone.startsWith("0")) phone="+260"+phone.slice(1);
  if(!phone.startsWith("+260")) phone="+260"+phone;
  const data={
    name: document.getElementById("firstName").value+" "+document.getElementById("lastName").value,
    phone: phone,
    amount: document.getElementById("loanAmount").value,
    message: "Type: "+document.getElementById("loanType").value+" | Duration: "+document.getElementById("loanDuration").value+" months | Purpose: "+document.getElementById("loanPurpose").value+" | Job: "+document.getElementById("employment").value+" | Income: ZMW "+document.getElementById("income").value,
    consent: document.getElementById("consent").checked ? "yes" : "no"
  };
  try{
    result.textContent="Sending...";
    const res=await fetch("/api/inquiry",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
    const ans=await res.json();
    if(!res.ok) throw new Error(ans.message);
    showPage("successPage");
  }catch(e){ result.textContent=e.message; }
});

// Admin
document.getElementById("loadInquiries").addEventListener("click", async()=>{
  const res=await fetch("/api/admin/inquiries");
  const list=await res.json();
  const box=document.getElementById("adminList");
  box.innerHTML=list.length===0?"<p>No inquiries yet.</p>":"";
  list.forEach(item=>{
    const d=document.createElement("div"); d.className="admin-card";
    d.innerHTML="<b>#"+item.id+" - "+item.name+"</b><br>Phone: "+item.phone+"<br>Amount: ZMW "+item.amount+"<br>"+item.message+"<br><b>Status: "+item.status+"</b><br><br><button class='big-btn' onclick=\"decide("+item.id+",'approve')\">Approve</button><button class='grey-btn' onclick=\"decide("+item.id+",'decline')\">Decline</button>";
    box.appendChild(d);
  });
});
async function decide(id,action){
  await fetch("/api/admin/inquiries/"+id+"/"+action,{method:"POST"});
  document.getElementById("loadInquiries").click();
                                                             }
