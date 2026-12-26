// FAQ section — alag file, existing app.js untouched. Footer se pehle section jodta hai.
(function () {
  var faqs = [
    ["Order kaise karun?", "Upar wala Order Form bharo — naam, class, school, address, mobile number aur kitne pages ka kaam hai. Order bhejne ke baad hum confirmation karenge aur pickup time fix karenge."],
    ["Price kitna hai?", "Normal Classmate-size fair copy Rs.7 per page, diagram Rs.10 per diagram, chart/poster Rs.15 per chart. Full project Rs.300 se Rs.800 tak, size aur material par depend karta hai. Form me pages bharte hi estimated total khud dikh jayega."],
    ["Payment kab karna hai?", "Payment hum delivery ke baad hi lenge — pehle nahi. Pehle kaam complete, phir payment — yahi hamara trust hai."],
    ["Copy pickup aur delivery kaise hogi?", "Copy tumhare ghar se pickup hogi aur kaam complete karke ghar par hi delivery hogi. Rajni Chowk se 1 km tak pickup free hai, uske baad doori ke hisaab se Rs.10 / Rs.15 / Rs.25 / Rs.50 lagta hai."],
    ["Kitne din me kaam milega?", "Pages aur queue par depend karega. Lagbhag 10 pages = 1 din, 20 pages = 2 din. Naye order ko pehle wale kaam ke baad next appointment milega, jo confirmation par fix hoga."],
    ["Same-day urgent mil sakta hai?", "Haan, 30 pages tak same-day urgent mil sakta hai, uspar 50% extra lagega. 30 pages se zyada par same-day urgent nahi milega — itna kaam ek din me nahi hoga."],
    ["Service area kahan tak hai?", "Rajni Chowk, Purnia ke 6 km ke andar ke schools ke liye. 6 km se bahar walo ko pehle hamare Instagram page se special schedule fix karna hoga."],
    ["Kya-kya kaam hota hai?", "Fair copy, diagram, chart/poster, full project aur practical file — neat handwriting aur achhi presentation ke saath."],
    ["Copy ka size bada ho to?", "Order form me copy size select karna hota hai. Badi copy par price form me estimate ke saath saaf dikh jayega, confirmation par final bata diya jayega."],
    ["Receipt milegi kya?", "Haan. Form bharne ke baad \"Download My Receipt as PDF\" se apni receipt download kar sakte ho, jisme order ki saari details aur estimated total hoga."],
    ["Kaam pasand na aaye ya koi dikkat ho to?", "Website ke neeche Complaint wala option hai. Wahan apni dikkat likho, chaaho to photo bhi laga sakte ho. Hum use dekhkar solve karenge."],
    ["Writer team join karna hai, kaise karun?", "Neeche Join Team wale icon se join form bharo. Writer ko har kaam ka 60% milta hai. Team me joining confirmation ke baad hi hoti hai."]
  ];
  var section = document.createElement("section");
  section.id = "faq";
  section.className = "section";
  var html = "<h2>Frequently Asked Questions</h2><div class=\"faq-list\">";
  faqs.forEach(function (f) {
    html += "<details class=\"faq-item\"><summary>" + f[0] + "</summary><p>" + f[1] + "</p></details>";
  });
  html += "</div>";
  section.innerHTML = html;
  var footer = document.querySelector("footer");
  if (footer) footer.parentNode.insertBefore(section, footer);
  else document.body.appendChild(section);
})();
