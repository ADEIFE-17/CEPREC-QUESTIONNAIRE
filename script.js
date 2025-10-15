const qs = (s, ctx = document) => ctx.querySelector(s);
const qsa = (s, ctx = document) => Array.from(ctx.querySelectorAll(s));

document.addEventListener("DOMContentLoaded", () => {
  const btn = document.getElementById("toggleIntro");
  const content = document.getElementById("introText");

  if (!btn || !content) {
    console.warn(
      "Intro toggle: button or content not found (ids checked: #toggleIntro/#cls, #introText/#para)."
    );
    return;
  }

  if (!btn.hasAttribute("aria-expanded"))
    btn.setAttribute("aria-expanded", "false");
  btn.textContent =
    btn.getAttribute("aria-expanded") === "true" ? "Hide" : "Read more";

  btn.addEventListener("click", () => {
    const expanded = btn.getAttribute("aria-expanded") === "true";
    btn.setAttribute("aria-expanded", String(!expanded));
    content.classList.toggle("show", !expanded);
    btn.textContent = expanded ? "Read more" : "Hide";
  });
});

let selectedAppliances = [];

function updateSelectedAppliances() {
  selectedAppliances = qsa('input[name="appliances"]:checked').map(
    (el) => el.value
  );
  renderFreqTable();
  renderTodTable();
}

if (qsa('input[name="appliances"]').length) {
  qsa('input[name="appliances"]').forEach((el) => {
    el.addEventListener("change", updateSelectedAppliances);
  });
}

const SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbzq9YtqwdNTc5bZt09ZDdr-m4GEAuAR8wyPXhwRRtku5leE4w1yhTP-kdhVod0dYg2fGA/exec"; 

async function submitForm(data) {
  try {
    let res = await fetch(SCRIPT_URL, {
      method: "POST",
      body: JSON.stringify(data),
      headers: {
        "Content-Type": "application/json",
      },
    });
    let result = await res.json();
    if (result.result === "success") {
      alert("Response saved successfully!");
    } else {
      alert("Error: " + result.error);
    }
  } catch (err) {
    alert("Submission failed: " + err.message);
  }
}


const pages = qsa(".page");
let current = 0;
const progressBars = {
  0: "#progressBar",
  1: "#progressBar1",
  2: "#progressBar2",
  3: "#progressBar3",
  4: "#progressBar4",
  5: "#progressBar5",
  6: "#progressBar6",
};

function showPage(index) {
  if (index < 0 || index >= pages.length) return;
  pages.forEach((p, i) => {
    p.classList.remove("active", "left");
    if (i < index) p.classList.add("left");
    if (i === index) p.classList.add("active");
  });
  current = index;
  
  const pct = Math.round(((index + 1) / pages.length) * 100);
  Object.values(progressBars).forEach((id) => {
    const el = qs(id);
    if (el)
      el.style.width = `${Math.round(((index + 1) / pages.length) * 100)}%`;
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}


if (qs("#introNext"))
  qs("#introNext").addEventListener("click", () => pageNext(0, 1));
if (qs("#sec1Back"))
  qs("#sec1Back").addEventListener("click", () => pagePrev(1, 0));
if (qs("#sec1Next"))
  qs("#sec1Next").addEventListener("click", () => pageNext(1, 2));
if (qs("#sec2Back"))
  qs("#sec2Back").addEventListener("click", () => pagePrev(2, 1));
if (qs("#sec2Next"))
  qs("#sec2Next").addEventListener("click", () => pageNext(2, 3));
if (qs("#sec3Back"))
  qs("#sec3Back").addEventListener("click", () => pagePrev(3, 2));
if (qs("#sec3Next"))
  qs("#sec3Next").addEventListener("click", () => pageNext(3, 4));
if (qs("#sec4Back"))
  qs("#sec4Back").addEventListener("click", () => pagePrev(4, 3));
if (qs("#sec4Next"))
  qs("#sec4Next").addEventListener("click", () => pageNext(4, 5));
if (qs("#sec5Back"))
  qs("#sec5Back").addEventListener("click", () => pagePrev(5, 4));
if (qs("#sec5Next"))
  qs("#sec5Next").addEventListener("click", () => pageNext(5, 6));
if (qs("#sec6Back"))
  qs("#sec6Back").addEventListener("click", () => pagePrev(6, 5));
if (qs("#introBack"))
  qs("#introBack").addEventListener("click", () => pagePrev(0, -1)); 

function pageNext(curr, next) {
  if (curr !== current) {
    showPage(current);
    return;
  } 
  if (curr === 1) {
    const c1 = qs('input[name="consent_voluntary"]:checked');
    const c2 = qs('input[name="consent_agree"]:checked');
    if (!c1 || !c2) {
      alert("Please answer both consent questions.");
      return;
    }
    if (c1.value !== "Yes" || c2.value !== "Yes") {
      alert("Both consent answers must be YES to proceed.");
      return;
    }
  }
  const invalid = qsa(`#page-${curr} [required]`).some((el) => {
    if ((el.type === "radio" || el.type === "checkbox") && el.name) {
      const group = qsa(`#page-${curr} [name="${el.name}"]`);
      return !group.some((g) => g.checked);
    }
    if (
      el.tagName === "SELECT" ||
      el.tagName === "INPUT" ||
      el.tagName === "TEXTAREA"
    ) {
      return !el.value;
    }
    return false;
  });
  if (invalid) {
    alert("Please complete required fields before continuing.");
    return;
  }

  if (qs("#lockBack") && qs("#lockBack").checked) {
    
    qsa(
      `#page-${curr} input, #page-${curr} select, #page-${curr} textarea`
    ).forEach((i) => {
      if (i.type === "button" || i.tagName === "BUTTON") return;
      i.disabled = true;
    });
  }

  
  if (curr === 4) {
    const segEl = qs("#segmentSelect");
    const seg = segEl ? segEl.value : "";
    if (!seg) {
      alert("Please select an enumerator segment (or Auto-assign).");
      return;
    }
    if (seg === "1") {
      
      if (qs("#prime_segment")) qs("#prime_segment").value = "1";
      if (qs("#prime_shown_keys")) qs("#prime_shown_keys").value = "";
    } else {
      if (!qs("#prime_shown_keys") || !qs("#prime_shown_keys").value) {
        alert(
          'Please click "Randomize 3 questions" to pick items before continuing.'
        );
        return;
      }
    }
  }

  showPage(next);
}

function pagePrev(curr, prev) {
  if (qs("#lockBack") && qs("#lockBack").checked) {
    alert(
      "Back is disabled per study protocol. Uncheck the toggle if you need to go back."
    );
    return;
  }
  if (prev >= 0) showPage(prev);
}


const applianceRows = [
  "Fans and Coolers",
  "Air Conditioner",
  "Light bulbs",
  "Refrigerator and Freezers",
  "Dish Washers",
  "Cooking utensils",
  "Kettle",
  "Pressure Cookers",
  "Washing Machine",
  "Laptops and Computers",
  "Mobile Phone chargers",
  "Television",
  "Electric Pressing Iron",
  "Other Appliances",
];
const freqCols = [
  "More than once a day",
  "Once a day",
  "4-6 times a week",
  "2-3 times a week",
  "Once a week",
  "Don’t use",
];
const todCols = [
  "Morning (6am-11:59am)",
  "Afternoon (12pm-3:59pm)",
  "Evening (4pm-7:59pm)",
  "Night (8pm-5:59am)",
  "Don’t use",
];

function renderFreqTable() {
  const div = qs("#freqTable");
  if (!div) return;
  if (selectedAppliances.length === 0) {
    div.innerHTML = "<p class='small muted'>Select appliances above first.</p>";
    return;
  }
  const table = document.createElement("table");
  const thead = document.createElement("thead");
  const trh = document.createElement("tr");
  trh.appendChild(document.createElement("th")).innerText = "Appliance";
  freqCols.forEach((c) => {
    const th = document.createElement("th");
    th.innerText = c;
    trh.appendChild(th);
  });
  thead.appendChild(trh);
  table.appendChild(thead);

  const tb = document.createElement("tbody");
  selectedAppliances.forEach((appliance) => {
    const tr = document.createElement("tr");
    const tdName = document.createElement("td");
    tdName.innerText = appliance;
    tr.appendChild(tdName);
    freqCols.forEach((c) => {
      const td = document.createElement("td");
      td.innerHTML = `<input type="radio" name="freq_${appliance}" value="${c}">`;
      tr.appendChild(td);
    });
    tb.appendChild(tr);
  });
  table.appendChild(tb);
  div.innerHTML = "";
  div.appendChild(table);
}

function renderTodTable() {
  const div = qs("#todTable");
  if (!div) return;
  if (selectedAppliances.length === 0) {
    div.innerHTML = "<p class='small muted'>Select appliances above first.</p>";
    return;
  }
  const table = document.createElement("table");
  const thead = document.createElement("thead");
  const trh = document.createElement("tr");
  trh.appendChild(document.createElement("th")).innerText = "Appliance";
  todCols.forEach((c) => {
    const th = document.createElement("th");
    th.innerText = c;
    trh.appendChild(th);
  });
  thead.appendChild(trh);
  table.appendChild(thead);

  const tb = document.createElement("tbody");
  selectedAppliances.forEach((appliance) => {
    const tr = document.createElement("tr");
    const tdName = document.createElement("td");
    tdName.innerText = appliance;
    tr.appendChild(tdName);
    todCols.forEach((c) => {
      const td = document.createElement("td");
      td.innerHTML = `<input type="checkbox" name="tod_${appliance}" value="${c}">`;
      tr.appendChild(td);
    });
    tb.appendChild(tr);
  });
  table.appendChild(tb);
  div.innerHTML = "";
  div.appendChild(table);
}


const choices = [
  {
    n: 1,
    rows: [
      [
        "Renewable Energy Source for Electricity",
        "Microwind",
        "Hydro",
        "No Renewable Energy",
      ],
      [
        "Additional hours of electricity provided / Total hours of electricity accessible",
        "12 hours",
        "16 hours",
        "0 hours",
      ],
      ["Installation and Maintenance support", "No", "Yes", "Yes"],
      [
        "Diversity of Usable Appliances",
        "Lighting bulb and hand-phone charger",
        "Lighting bulb and hand-phone charger + Fridge, TV and Laptop",
        "No supported devices",
      ],
      [
        "Ownership",
        "Community part-ownership: Community in charge of day-to-day running; private partner assists with installation and development",
        "Private Ownership: Solely owned and managed by a private organisation",
        "No technology",
      ],
      ["Addition to monthly electricity bill in Naira", "₦4574", "₦1186", "₦0"],
    ],
  },
  {
    n: 2,
    rows: [
      [
        "Renewable Energy Source for Electricity",
        "Microwind",
        "Solar",
        "No Renewable Energy",
      ],
      [
        "Additional hours of electricity provided / Total hours of electricity accessible",
        "8 hours",
        "16 hours",
        "0 hours",
      ],
      ["Installation and Maintenance support", "Yes", "No", "Yes"],
      [
        "Diversity of Usable Appliances",
        "Lighting Bulb and hand-phone charger + Fridge, TV and Laptop + Washing machine, A/C and Electric Kettle",
        "Lighting bulb and hand-phone charger",
        "No supported devices",
      ],
      [
        "Ownership",
        "Community part-ownership: Community in charge of day-to-day running of the microgrid; private partner assists with installation and development",
        "Private Ownership: Solely owned and managed by a private organisation",
        "No technology",
      ],
      ["Addition to monthly electricity bill in Naira", "₦2033", "₦3727", "₦0"],
    ],
  },
  {
    n: 3,
    rows: [
      [
        "Renewable Energy Source for Electricity",
        "Hydro",
        "Microwind",
        "No Renewable Energy",
      ],
      [
        "Additional hours of electricity provided/Total hours of electricity accessible",
        "12 hours",
        "12 hours",
        "0 hours",
      ],
      ["Installation and Maintenance support", "No", "Yes", "Yes"],
      [
        "Diversity of Usable Appliances",
        "Lighting bulb and hand-phone charger",
        "Lighting Bulb and hand-phone charger + Fridge, TV and Laptop + Washing machine, A/C and Electric Kettle",
        "No supported devices",
      ],
      [
        "Ownership",
        "Community part-ownership: Community runs the microgrid; private partner installs & develops",
        "Private Ownership: Solely owned and managed by a private organisation",
        "No technology",
      ],
      ["Addition to monthly electricity bill in Naira", "₦1186", "₦4574", "₦0"],
    ],
  },
  {
    n: 4,
    rows: [
      [
        "Renewable Energy Source for Electricity",
        "Solar",
        "Microwind",
        "No Renewable Energy",
      ],
      [
        "Additional hours of electricity provided/Total hours of electricity accessible",
        "16 hours",
        "8 hours",
        "0 hours",
      ],
      ["Installation and Maintenance support", "Yes", "No", "Yes"],
      [
        "Diversity of Usable Appliances",
        "Lighting Bulb and hand-phone charger + Fridge, TV and Laptop",
        "Lighting bulb and hand-phone charger",
        "No supported devices",
      ],
      [
        "Ownership",
        "Community part-ownership: Community runs the microgrid; private partner installs & develops",
        "Private Ownership: Solely owned and managed by a private organisation",
        "No technology",
      ],
      ["Addition to monthly electricity bill in Naira", "₦4574", "₦1186", "₦0"],
    ],
  },
  {
    n: 5,
    rows: [
      [
        "Renewable Energy Source for Electricity",
        "Hydro",
        "Microwind",
        "No Renewable Energy",
      ],
      [
        "Additional hours of electricity provided/Total hours of electricity accessible",
        "4 hours",
        "20 hours",
        "0 hours",
      ],
      ["Installation and Maintenance support", "No", "Yes", "Yes"],
      [
        "Diversity of Usable Appliances",
        "Lighting Bulb and hand-phone charger + Fridge, TV and Laptop + Washing machine, A/C and Electric Kettle",
        "Lighting bulb and hand-phone charger",
        "No supported devices",
      ],
      [
        "Ownership",
        "Private Ownership: Solely owned and managed by a private organisation",
        "Community part-ownership: Community runs the microgrid; private partner installs & develops",
        "No technology",
      ],
      ["Addition to monthly electricity bill in Naira", "₦2880", "₦2033", "₦0"],
    ],
  },
  {
    n: 6,
    rows: [
      [
        "Renewable Energy Source for Electricity",
        "Solar",
        "Hydro",
        "No Renewable Energy",
      ],
      [
        "Additional hours of electricity provided/Total hours of electricity accessible",
        "4 hours",
        "20 hours",
        "0 hours",
      ],
      ["Installation and Maintenance support", "Yes", "No", "Yes"],
      [
        "Diversity of Usable Appliances",
        "Lighting Bulb and hand-phone charger + Fridge, TV and Laptop + Washing machine, A/C and Electric Kettle",
        "Lighting Bulb and hand-phone charger + Fridge, TV and Laptop + Washing machine, A/C and Electric Kettle",
        "No supported devices",
      ],
      [
        "Ownership",
        "Private Ownership: Solely owned and managed by a private organisation",
        "Community part-ownership: Community runs the microgrid; private partner installs & develops",
        "No technology",
      ],
      ["Addition to monthly electricity bill in Naira", "₦2033", "₦2880", "₦0"],
    ],
  },
  {
    n: 7,
    rows: [
      [
        "Renewable Energy Source for Electricity",
        "Hydro",
        "Solar",
        "No Renewable Energy",
      ],
      [
        "Additional hours of electricity provided/Total hours of electricity accessible",
        "16 hours",
        "8 hours",
        "0 hours",
      ],
      ["Installation and Maintenance support", "Yes", "No", "Yes"],
      [
        "Diversity of Usable Appliances",
        "Lighting bulb and hand-phone charger",
        "Lighting Bulb and hand-phone charger + Fridge, TV and Laptop",
        "No supported devices",
      ],
      [
        "Ownership",
        "Private Ownership: Solely owned and managed by a private organisation",
        "Community part-ownership: Community runs the microgrid; private partner installs & develops",
        "No technology",
      ],
      ["Addition to monthly electricity bill in Naira", "₦3727", "₦2033", "₦0"],
    ],
  },
  {
    n: 8,
    rows: [
      [
        "Renewable Energy Source for Electricity",
        "Microwind",
        "Solar",
        "No Renewable Energy",
      ],
      [
        "Additional hours of electricity provided/Total hours of electricity accessible",
        "20 hours",
        "4 hours",
        "0 hours",
      ],
      ["Installation and Maintenance support", "No", "Yes", "Yes"],
      [
        "Diversity of Usable Appliances",
        "Lighting Bulb and hand-phone charger + Fridge, TV and Laptop",
        "Lighting Bulb and hand-phone charger + Fridge, TV and Laptop + Washing machine, A/C and Electric Kettle",
        "No supported devices",
      ],
      [
        "Ownership",
        "Private Ownership: Solely owned and managed by a private organisation",
        "Community part-ownership: Community runs the microgrid; private partner installs & develops",
        "No technology",
      ],
      ["Addition to monthly electricity bill in Naira", "₦2880", "₦2880", "₦0"],
    ],
  },
];

function renderChoiceTables() {
  const wrap = qs("#choicesWrap");
  if (!wrap) return;
  wrap.innerHTML = "";
  choices.forEach((set) => {
    const card = document.createElement("div");
    card.style.marginBottom = "12px";
    card.style.border = "1px solid rgba(255,255,255,0.03)";
    card.style.padding = "12px";
    card.style.borderRadius = "10px";
    card.style.background =
      "linear-gradient(180deg,rgba(255,255,255,0.01),transparent)";
    const title = document.createElement("h3");
    title.style.margin = "0 0 8px";
    title.textContent = `4.${set.n} Choice ${set.n}`;
    card.appendChild(title);
    const table = document.createElement("table");
    const thead = document.createElement("thead");
    const trh = document.createElement("tr");
    [
      "Attribute",
      "Circular Microgrid-1",
      "Circular Microgrid-2",
      "No Circular Microgrid",
    ].forEach((t) => {
      const th = document.createElement("th");
      th.textContent = t;
      trh.appendChild(th);
    });
    thead.appendChild(trh);
    table.appendChild(thead);
    const tb = document.createElement("tbody");
    set.rows.forEach((r) => {
      const tr = document.createElement("tr");
      r.forEach((cell) => {
        const td = document.createElement("td");
        td.textContent = cell;
        tr.appendChild(td);
      });
      tb.appendChild(tr);
    });
    table.appendChild(tb);
    card.appendChild(table);

    const pick = document.createElement("div");
    pick.style.marginTop = "8px";
    pick.innerHTML = `Which choice do you prefer? &nbsp;
      <label class="pill"><input type="radio" name="choice_${set.n}" value="CMG1" required> CMG-1</label>
      <label class="pill"><input type="radio" name="choice_${set.n}" value="CMG2" required> CMG-2</label>
      <label class="pill"><input type="radio" name="choice_${set.n}" value="No" required> No circular microgrid</label>`;
    card.appendChild(pick);
    wrap.appendChild(card);
  });
}


const clsBtn = document.getElementById("cls");
if (clsBtn) {
  clsBtn.addEventListener("click", function () {
    const para = document.getElementById("para");
    const icon = document.getElementById("toggleIcon");
    if (!para) return;
    para.classList.toggle("hidden");
    const expanded = !para.classList.contains("hidden");
    try {
      this.setAttribute("aria-expanded", String(expanded));
    } catch (e) {
    }
    if (icon) {
      icon.style.transition = "transform 0.3s ease";
      icon.style.transform = expanded ? "rotate(180deg)" : "rotate(0deg)";
    }
  });
}

const likertItems = [
  ["1.1", "Circular microgrids would be useful for me"],
  ["1.2", "I could use circular microgrids to achieve other important things"],
  ["1.3", "I could use circular microgrids to reduce my electricity bills"],
  [
    "1.4",
    "I could use circular microgrids to reduce my dependence on the national grid",
  ],
  ["2.1", "I could easily learn to use circular microgrids"],
  ["2.2", "Using a circular microgrid is clear and understandable to me"],
  ["2.3", "I think that it is easy to use a circular microgrid"],
  ["2.4", "I could quickly learn how to use a circular microgrid"],
  [
    "3.1",
    "People who are important to me would encourage me to use circular microgrids",
  ],
  [
    "3.2",
    "People who influence my decisions would encourage me to use circular microgrids",
  ],
  [
    "3.3",
    "If my family and friends had a good experience, I would be more likely to use a circular microgrid",
  ],
  [
    "3.4",
    "Information from traditional media and social media would encourage me to use circular microgrids",
  ],
  ["4.1", "I have the resources to install circular microgrids"],
  ["4.2", "I have the necessary knowledge to use circular microgrids"],
  [
    "4.3",
    "I believe that circular microgrids can be used with my current lifestyle",
  ],
  ["4.4", "I could get help if I had a problem with my circular microgrid"],
  ["5.1", "I would feel independent using a circular microgrid"],
  ["5.2", "I would feel free using a circular microgrid"],
  ["5.3", "Using a circular microgrid would make me feel satisfied"],
  ["5.4", "I would feel empowered by using a circular microgrid"],
  ["6.1", "I would feel that circular microgrids are affordable"],
  ["6.2", "I would have a good value for my money using a microgrid"],
  [
    "6.3",
    "Circular microgrids could serve as a good investment for my household",
  ],
  [
    "6.4",
    "Incentives from the government would increase my desire to use circular microgrids",
  ],
  [
    "7.1",
    "I am aware that natural resources such as coal, diesel, and petroleum are limited",
  ],
  [
    "7.2",
    "Using a circular microgrid can help reduce carbon emissions from generators",
  ],
  ["7.3", "A circular microgrid can save on land use"],
  [
    "7.4",
    "I consider the environmental impact of my action when deciding to use a circular microgrid",
  ],
  ["8.1", "If made available, I intend to install a circular microgrid"],
  ["8.2", "I would like to be allowed to install a circular microgrid"],
  ["8.3", "I would follow developments on the circular microgrids"],
  [
    "9.1",
    "My religion or spiritual beliefs support the use of renewable energy",
  ],
  [
    "9.2",
    "I would be open to microgrids if I were involved in decisions about their installation",
  ],
];

function renderLikert() {
  const wrap = qs("#likertWrap");
  if (!wrap) return;
  wrap.innerHTML = "";
  const table = document.createElement("table");
  const thead = document.createElement("thead");
  const trh = document.createElement("tr");
  ["S.No", "Statement", "1", "2", "3", "4", "5"].forEach((t) => {
    const th = document.createElement("th");
    th.textContent = t;
    trh.appendChild(th);
  });
  thead.appendChild(trh);
  table.appendChild(thead);
  const tb = document.createElement("tbody");
  likertItems.forEach(([code, text], idx) => {
    const tr = document.createElement("tr");
    const td0 = document.createElement("td");
    td0.textContent = code;
    tr.appendChild(td0);
    const td1 = document.createElement("td");
    td1.style.textAlign = "left";
    td1.textContent = text;
    tr.appendChild(td1);
    for (let i = 1; i <= 5; i++) {
      const td = document.createElement("td");
      td.innerHTML = `<input type="radio" name="likert_${code}" value="${i}" aria-label="${code}=${i}">`;
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  });
  table.appendChild(tb);
  wrap.appendChild(table);
}

/* ======= Section 3 priming ======= */
const neutralItems = [
  { key: "3.1", text: "Nigeria is in Africa the" },
  { key: "3.2", text: "jollof rice like people many" },
  { key: "3.3", text: "live fish in water cat" },
  { key: "3.4", text: "is bad NEPA sometimes" },
  { key: "3.5", text: "Super Eagles I like the" },
];
const honestyItems = [
  { key: "3.6", text: "is this honest person an" },
  { key: "3.7", text: "always truth must say you" },
  { key: "3.8", text: "are red tomatoes the" },
  { key: "3.9", text: "I fair woman met a" },
  { key: "3.10", text: "says he always truth the" },
];

function pickNRandom(arr, n) {
  const out = [];
  const copy = arr.slice();
  while (out.length < n && copy.length) {
    const idx = Math.floor(Math.random() * copy.length);
    out.push(copy.splice(idx, 1)[0]);
  }
  return out;
}

if (qs("#randomizeBtn")) {
  qs("#randomizeBtn").addEventListener("click", () => {
    const segEl = qs("#segmentSelect");
    const seg = segEl ? segEl.value : "";
    if (!seg) {
      alert("Please select a segment first (or use Auto-assign).");
      return;
    }
    if (seg === "1") {
      alert(
        "Segment 1 skips Session 3 — nothing to randomize. Click Next to continue."
      );
      if (qs("#primingArea")) qs("#primingArea").classList.add("hidden");
      if (qs("#primingQuestions")) qs("#primingQuestions").innerHTML = "";
      if (qs("#prime_shown_keys")) qs("#prime_shown_keys").value = "";
      if (qs("#prime_segment")) qs("#prime_segment").value = "1";
      return;
    }
    const pool = seg === "2" ? neutralItems.slice() : honestyItems.slice();
    const picked = pickNRandom(pool, 3);
    const container = qs("#primingQuestions");
    if (!container) return;
    container.innerHTML = "";
    picked.forEach((it, idx) => {
      const wrapper = document.createElement("div");
      wrapper.style.marginTop = "8px";
      wrapper.style.padding = "10px";
      wrapper.style.borderRadius = "8px";
      wrapper.style.background = "rgba(255,255,255,0.01)";
      wrapper.innerHTML = `<label style="font-weight:600">Priming ${
        idx + 1
      } — words: <span style="font-weight:400">${it.text}</span></label>
        <div class="small" style="margin:6px 0">Ask the participant to make one sentence using these words. Record their response below.</div>
        <input type="hidden" name="prime_${idx + 1}_key" value="${it.key}">
        <textarea name="prime_${
          idx + 1
        }_response" rows="2" placeholder="Participant sentence" required style="width:100%;"></textarea>`;
      container.appendChild(wrapper);
    });
    if (qs("#primingArea")) qs("#primingArea").classList.remove("hidden");
    if (qs("#prime_shown_keys"))
      qs("#prime_shown_keys").value = picked.map((p) => p.key).join(",");
    if (qs("#prime_segment")) qs("#prime_segment").value = seg;
  });
}

if (qs("#autoAssignBtn")) {
  qs("#autoAssignBtn").addEventListener("click", () => {
    const assigned = (Math.floor(Math.random() * 3) + 1).toString();
    if (qs("#segmentSelect")) qs("#segmentSelect").value = assigned;
    alert(
      "Assigned segment: " +
        assigned +
        (assigned === "1" ? " (this will skip Session 3)" : "")
    );
    if (assigned !== "1" && qs("#randomizeBtn")) qs("#randomizeBtn").click();
  });
}

function toggle(el, show) {
  if (!el) return;
  if (show) {
    el.classList.remove("hidden");
    el.style.display = "";
  } else {
    el.classList.add("hidden");
    el.style.display = "none";
    if (el.tagName === "INPUT" || el.tagName === "TEXTAREA") el.value = "";
  }
}

const hhEth = qs("#hh_ethnicity"),
  hhEthOther = qs("#hh_ethnicity_other");
if (hhEth) {
  toggle(hhEthOther, hhEth.value === "Other");
  hhEth.addEventListener("change", () =>
    toggle(hhEthOther, hhEth.value === "Other")
  );
}

const emp = qs("#employment"),
  empOther = qs("#employment_other");
if (emp) {
  toggle(empOther, emp.value === "Other");
  emp.addEventListener("change", () => toggle(empOther, emp.value === "Other"));
}

const wh = qs("#work_hours"),
  whOther = qs("#work_hours_other");
if (wh) {
  toggle(whOther, wh.value === "Other");
  wh.addEventListener("change", () => toggle(whOther, wh.value === "Other"));
}

const pe = qs("#primary_energy"),
  peOther = qs("#primary_energy_other");
if (pe) {
  toggle(peOther, pe.value === "Other");
  pe.addEventListener("change", () => toggle(peOther, pe.value === "Other"));
}

(function () {
  const cb =
    qs("#appliance_other_cb") ||
    qsa('#appliances_list input[type="checkbox"]').find(
      (i) => i.value === "Other"
    );
  const input = qs("#appliances_other");
  if (cb) {
    toggle(input, cb.checked);
    cb.addEventListener("change", () => toggle(input, cb.checked));
  } else {
    const cb2 = qs("#appliance_other_cb");
    if (cb2) {
      toggle(input, cb2.checked);
      cb2.addEventListener("change", () => toggle(input, cb2.checked));
    }
  }
})();

const chcb = qs("#channels_other_cb"),
  chinput = qs("#channels_other");
if (chcb) {
  toggle(chinput, chcb.checked);
  chcb.addEventListener("change", () => toggle(chinput, chcb.checked));
}

qsa('input[name="benefited_program"]').forEach((el) => {
  el.addEventListener("change", (e) =>
    qs("#program_experience_wrap").classList.toggle(
      "hidden",
      e.target.value !== "Yes"
    )
  );
});

qsa('input[name="sufficient_electricity"]').forEach((el) => {
  el.addEventListener("change", (e) =>
    qs("#outage_block").classList.toggle("hidden", e.target.value !== "No")
  );
});
qsa('input[name="has_microgrid"]').forEach((el) => {
  el.addEventListener("change", (e) =>
    qs("#microgrid_hours_wrap").classList.toggle(
      "hidden",
      e.target.value !== "Yes"
    )
  );
});

const fieldMap = {
  enumId: "name",
  consent_voluntary: "voluntaryConsent",
  consent_agree: "agreeConsent",
  hh_head: "household_head",
  hh_age_band: "age_range",
  hh_gender: "gender",
  hh_ethnicity: "ethnicity",
  hh_ethnicity_other: "ethnicity_other",
  hh_total: "household_total",
  hh_children_u12: "children_under12",
  hh_teens_13_19: "teenagers_13_19",
  hh_school_attending: "children_in_school",
  elec_access: "electricity_access",
  other_energy: "other_energy_source",
  outage_freq: "outage_frequency",
  willing_alt: "alternative_source",
  electricity_spend_band: "electricity_spend_range",
};

function collectForm() {
  const fd = new FormData();
  qsa("input,select,textarea").forEach((el) => {
    const name = el.name;
    if (!name) return;
    if (el.type === "checkbox") {
      if (el.checked) fd.append(name, el.value);
    } else if (el.type === "radio") {
      if (el.checked) fd.append(name, el.value);
    } else {
      fd.append(name, el.value || "");
    }
  });

  const out = {};
  for (const [k, v] of fd.entries()) {
    if (out[k] === undefined) out[k] = v;
    else if (Array.isArray(out[k])) {
      out[k].push(v);
    } else {
      out[k] = [out[k], v];
    }
  }

  for (const k in out) {
    if (Array.isArray(out[k])) {
      out[k] = out[k].join("\n");
    }
  }

  out["appliances"] = selectedAppliances.join("\n");

  selectedAppliances.forEach((appliance) => {
    const picked =
      (qsa(`[name="freq_${appliance}"]`).find((x) => x.checked) || {}).value ||
      "";
    out[`frequency_week_${appliance}`] = picked;
  });

  selectedAppliances.forEach((appliance) => {
    const picked = qsa(`[name="tod_${appliance}"]:checked`)
      .map((el) => el.value)
      .join("; ");
    out[`appliance_used_during_day_${appliance}`] = picked;
  });

  likertItems.forEach(([code, _], idx) => {
    const v =
      (qsa(`[name="likert_${code}"]`).find((x) => x.checked) || {}).value || "";
    out[`likert_${code}`] = v;
  });

  out["enumerator_id"] = (qs("#enumId") && qs("#enumId").value.trim()) || "";
  out["segment"] =
    (qs("#prime_segment") && qs("#prime_segment").value) ||
    (qs("#segmentSelect") && qs("#segmentSelect").value) ||
    "";
  out["interview_location"] =
    (qs("#location") && qs("#location").value.trim()) || "";
  out["_submitted_at"] = new Date().toISOString();

  return out;
}

async function submitAll() {
  const enumId = qs("#enumId") && qs("#enumId").value.trim();
  if (!enumId) {
    alert("Enumerator ID is required (top-left).");
    return;
  }
  const seg = qs("#segmentSelect") && qs("#segmentSelect").value;
  if (!seg) {
    alert("Please select Section 3 segment (or Auto-assign).");
    return;
  }

  const data = collectForm();
  try {
    await fetch(SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        timestamp: new Date().toISOString(),
        respondent_id:
          crypto && crypto.randomUUID
            ? crypto.randomUUID()
            : "id-" + Date.now(),
        data,
      }),
    });
    if (qs("#success")) qs("#success").classList.remove("hidden");
    qsa("input,select,textarea,button").forEach((el) => (el.disabled = true));
    showPage(0);
    window.scrollTo({ top: 0, behavior: "smooth" });
  } catch (err) {
    alert(
      "Submission failed — check SCRIPT_URL and internet connection. See console for details."
    );
    console.error(err);
  }
}

if (qs("#submitBtn")) qs("#submitBtn").addEventListener("click", submitAll);

document.addEventListener("DOMContentLoaded", () => {
  renderFreqTable();
  renderTodTable();
  renderChoiceTables();
  renderLikert();
  if (hhEth) toggle(hhEthOther, hhEth.value === "Other");
  if (emp) toggle(empOther, emp.value === "Other");
  if (wh) toggle(whOther, wh.value === "Other");
  if (pe) toggle(peOther, pe.value === "Other");
  const ab = qs("#appliance_other_cb");
  if (ab) toggle(qs("#appliances_other"), ab.checked);
  if (chcb) toggle(chinput, chcb.checked);
});

history.pushState(null, null, location.href);
window.addEventListener("popstate", function () {
  history.pushState(null, null, location.href);
});
