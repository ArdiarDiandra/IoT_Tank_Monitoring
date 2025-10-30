import { initializeApp} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getDatabase, ref, set, onValue, get,child, orderByKey, startAt,endAt,query, update } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js";

// Firebase Configuration
const firebaseConfig = {
    apiKey: "AIzaSyAYYuIKt8QEDSOL0OPXibt3Ev2hRU2rTcU",
    authDomain: "ship-monitoring-its.firebaseapp.com",
    databaseURL: "https://ship-monitoring-its-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "ship-monitoring-its",
    storageBucket: "ship-monitoring-its.firebasestorage.app",
    messagingSenderId: "125517857279",
    appId: "1:125517857279:web:5bb593f3d481049e2867ca"
  };

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const database = getDatabase(app);



const tank1 = document.getElementById("tank1");
const tankVol1 = document.getElementById("tank-vol1");
const tank2 = document.getElementById("tank2");
const tankVol2 = document.getElementById("tank-vol2");
const tank3 = document.getElementById("tank3");
const tankVol3 = document.getElementById("tank-vol3");
const tank4 = document.getElementById("tank4");
const tankVol4 = document.getElementById("tank-vol4");
const tank5 = document.getElementById("tank5");
const tankVol5 = document.getElementById("tank-vol5");
const tank6 = document.getElementById("tank6");
const tankVol6 = document.getElementById("tank-vol6");
const load1 = document.getElementById("load1");
const load2 = document.getElementById("load2");
const load3 = document.getElementById("load3");
const load4 = document.getElementById("load4");
const load5 = document.getElementById("load5");
const load6 = document.getElementById("load6");
const sea = document.getElementById("val-sea");
const load = document.getElementById("val-load");
const lat = document.getElementById("val-lat");
const lon = document.getElementById("val-lon");
const danger_fs = document.getElementById("FS-alert");
const danger_ms = document.getElementById("MS-alert");
const danger_as = document.getElementById("AS-alert");
const danger_fp = document.getElementById("FP-alert");
const danger_mp = document.getElementById("MP-alert");
const danger_ap = document.getElementById("AP-alert");
const tank_fs = document.getElementById("FS-tank");
const tank_ms = document.getElementById("MS-tank");
const tank_as = document.getElementById("AS-tank");
const tank_fp = document.getElementById("FP-tank");
const tank_mp = document.getElementById("MP-tank");
const tank_ap = document.getElementById("AP-tank");
const title_fs = document.getElementById("FS-title");
const title_ms = document.getElementById("MS-title");
const title_as = document.getElementById("AS-title");
const title_fp = document.getElementById("FP-title");
const title_mp = document.getElementById("MP-title");
const title_ap = document.getElementById("AP-title");
const title2_fs = document.getElementById("FS-title2");
const title2_ms = document.getElementById("MS-title2");
const title2_as = document.getElementById("AS-title2");
const title2_fp = document.getElementById("FP-title2");
const title2_mp = document.getElementById("MP-title2");
const title2_ap = document.getElementById("AP-title2");


const button = document.getElementById("record");
const btnfinal = document.getElementById("final");

let blinkIntervals = [null, null, null, null, null, null];

const alertElements =[title_fp, title_mp,title_ap,title_fs, title_ms,title_as];
const alertElements2 =[tank1,tank2,tank3,tank4,tank5,tank6];
const alertElements3 =[title2_fp, title2_mp,title2_ap,title2_fs, title2_ms,title2_as];
const alertElements4 =[load1,load2,load3,load4,load5,load6];
const blinkMessages = [[], [], [], [], [], []];
const blinkMessages2 = [[], [], [], [], [], []];
const isBlinking = [false, false, false, false, false, false];
let blinkIndex = [0, 0, 0, 0, 0, 0];
let sharedBlinkIndex = 0; 
let sharedBlinkInterval = null;
const messages = [`Tank-Sensor`, `Different-Value`];
const messages2 = [`Load`, `Missing-Load`];
const color = [`#ffffff`, `#D94141`];
const color2 = [`#001233`, `#D94141`];

// Leaflet Map Initialization
const map = L.map('map-view').setView([-7.192565640935393, 112.73221686484169], 19);

const satelliteLayer = L.tileLayer('https://{s}.google.com/vt/lyrs=s&x={x}&y={y}&z={z}', {
  maxZoom: 21,
  minZoom: 13,
  subdomains: ['mt0', 'mt1', 'mt2', 'mt3'],
  attribution: '&copy; Google'
});
satelliteLayer.addTo(map);
const customIcon = L.divIcon({
  className: 'custom-marker',
  html: `<img src="boat.png" class="rotating-image">`,
  iconSize: [60, 60],
  iconAnchor: [30, 30],
});

const marker = L.marker([-7.192565640935393, 112.73221686484169], { icon: customIcon }).addTo(map);
// marker.bindPopup("Lokasi Kapal").openPopup();

let previousCoordinates = { lat: -7.192565640935393, lng: 112.73221686484169 };

// Function to update marker position
function updateMarker(lat, lng,heading = 180.0) {
  marker.setLatLng([lat, lng],{});
  map.setView([lat, lng], map.getZoom());
  // console.log(marker.getElement());
  const el = marker.getElement();
  const img = el.querySelector('img');
  img.style.transform = `rotate(${heading}deg)`;
}
function startSharedBlinking() {
  if (sharedBlinkInterval) return;

  sharedBlinkInterval = setInterval(() => {
    sharedBlinkIndex = 1 - sharedBlinkIndex; // Toggle between 0 and 1
    
    for (let i = 0; i < 6; i++) {
      if (isBlinking[i] && blinkMessages[i].length > 0) {
        alertElements[i].innerText = messages[sharedBlinkIndex];
        alertElements3[i].innerText = messages2[sharedBlinkIndex];
        alertElements[i].style.color = color[sharedBlinkIndex];
        alertElements3[i].style.color = color[sharedBlinkIndex];
        alertElements2[i].innerText = parseFloat(blinkMessages[i][sharedBlinkIndex]).toFixed(2);
        alertElements4[i].innerText = parseFloat(blinkMessages2[i][sharedBlinkIndex]).toFixed(2);
        alertElements2[i].style.color = color2[sharedBlinkIndex];
        alertElements4[i].style.color = color2[sharedBlinkIndex];
        alertElements[i].classList.add("blinking");
        alertElements3[i].classList.add("blinking");
        alertElements2[i].classList.add("blinking2");
        alertElements4[i].classList.add("blinking2");
      }
    }
  }, 2000);
}
function stopBlinking(index) {
  isBlinking[index] = false;
  alertElements[index].classList.remove("blinking");
  alertElements2[index].classList.remove("blinking2");
  alertElements3[index].classList.remove("blinking");
  alertElements4[index].classList.remove("blinking2");
  alertElements[index].innerText = "Tank-Sensor";
  alertElements2[index].innerText = parseFloat(blinkMessages[index][0]).toFixed(2);
  alertElements3[index].innerText = "Load";
  alertElements4[index].innerText = parseFloat(blinkMessages2[index][0]).toFixed(2);
  alertElements[index].style.color = color[0];
  alertElements2[index].style.color = color2[0];
  alertElements3[index].style.color = color[0];
  alertElements4[index].style.color = color2[0];
}
setInterval(() => {
  const dbRef = ref(database, `/realtime/realtime`);  
  get(dbRef).then(snapshot => {
    const data = snapshot.val();
    const lat = parseFloat(data.loc.lat) || 0.0;
    const lng = parseFloat(data.loc.lon) || 0.0;
    
    // Original heading + 90, then normalize to [0, 360)
    let head = (parseFloat(data.heading) + 110) % 360;
    if (head < 0) head += 360;

    if (lat !== 0.000000 && lng !== 0.000000) {
        previousCoordinates = { lat, lng };
        updateMarker(lat, lng, head);
    } else {
        updateMarker(previousCoordinates.lat, previousCoordinates.lng, head);
    }
    }).catch(error => {
        console.error("Error fetching data from Firebase:", error);
    });
}, 1000);
setInterval(() => {
    const dbRef = ref(database,`/`);
    const dbRefp = ref(database,`/`);
    get(dbRef).then(snapshot => {
        const data = snapshot.val();
        tankVol1.innerText = ((parseFloat(data.realtime.realtime.sealevel.Forward.port).toFixed(2))-0.3).toFixed(2);
        tankVol2.innerText = ((parseFloat(data.realtime.realtime.sealevel.Middle.port))-1.5).toFixed(2);
        tankVol3.innerText = (parseFloat(data.realtime.realtime.sealevel.After.port).toFixed(2)-0.6).toFixed(2);
        tankVol4.innerText = ((parseFloat(data.realtime.realtime.sealevel.Forward.stbd))-0.4).toFixed(2);
        tankVol5.innerText = ((parseFloat(data.realtime.realtime.sealevel.Middle.stbd))-0.6).toFixed(2);
        tankVol6.innerText = ((parseFloat(data.realtime.realtime.sealevel.After.stbd))-0.8).toFixed(2);
        const tankvalFP = data.realtime.realtime.tank1.heigth;
        const tankvalMP = data.realtime.realtime.tank2.heigth;
        const tankvalAP = data.realtime.realtime.tank3.heigth;
        const tankvalFS = data.realtime.realtime.tank4.heigth;
        const tankvalMS = data.realtime.realtime.tank5.heigth;
        const tankvalAS = data.realtime.realtime.tank6.heigth;
        const paramvalFP = data.parameter.tank1;
        const paramvalMP = data.parameter.tank2;
        const paramvalAP = data.parameter.tank3;
        const paramvalFS = data.parameter.tank4;
        const paramvalMS = data.parameter.tank5;
        const paramvalAS = data.parameter.tank6;
        const load1l = (parseFloat(data.parameter.tank1)*data.realtime.realtime.tank1.heigth).toFixed(2);
        const load2l = (parseFloat(data.parameter.tank2)*data.realtime.realtime.tank2.heigth).toFixed(2);
        const load3l = (parseFloat(data.parameter.tank3)*data.realtime.realtime.tank3.heigth).toFixed(2);
        const load4l = (parseFloat(data.parameter.tank4)*data.realtime.realtime.tank4.heigth).toFixed(2);
        const load5l = (parseFloat(data.parameter.tank5)*data.realtime.realtime.tank5.heigth).toFixed(2);
        const load6l = (parseFloat(data.parameter.tank6)*data.realtime.realtime.tank6.heigth).toFixed(2);        
        lat.innerText = data.realtime.realtime.loc.lat;
        lon.innerText = data.realtime.realtime.loc.lon;
        get(dbRefp).then(snapshot1=>{
          const data1 = snapshot1.val();
          const draftData = data.realtime.realtime.sealevel;

          const LBP = parseFloat(data1.parameter.LBP);
          const LFi = parseFloat(data1.parameter.LF);
          const LAi = parseFloat(data1.parameter.LA);

          const fwdPort = parseFloat(draftData.Forward.port);
          const fwdStbd = parseFloat(draftData.Forward.stbd);
          const aftPort = parseFloat(draftData.After.port);
          const aftStbd = parseFloat(draftData.After.stbd);
          const midPort = parseFloat(draftData.Middle.port);
          const midStbd = parseFloat(draftData.Middle.stbd);

          const LBM = LBP - LFi - LAi;
          const fwdMean = (fwdPort + fwdStbd) / 2;
          const aftMean = (aftPort + aftStbd) / 2;
          const midMean = (midPort + midStbd) / 2;
          const TrimA = aftMean - fwdMean;

          const fwdCorr = TrimA * LFi / LBM;
          const aftCorr = TrimA * LAi / LBM;
          const midCorr = TrimA * LFi / LBM;

          const corrFwdP = fwdMean + fwdCorr;
          const corrAftP = aftMean + aftCorr;
          const corrMidP = midMean + midCorr;

          const meanFA = (corrFwdP + corrAftP) / 2;
          const MoM = (corrMidP + meanFA) / 2;
          sea.innerText = MoM.toFixed(3);
        });
        const check_timestamp = data.parameter.final;
        const dangers =[danger_fp, danger_mp,danger_ap,danger_fs, danger_ms,danger_as];
        const tanks =[tank_fp, tank_mp,tank_ap,tank_fs, tank_ms,tank_as];
        const tankVolumes = [tankvalFP, tankvalMP,tankvalAP,tankvalFS, tankvalMS,tankvalAS];
        const loadVolumes = [paramvalFP, paramvalMP,paramvalAP,paramvalFS, paramvalMS,paramvalAS];
        
        if (check_timestamp != "0") {
          const storageRef = data.storage[check_timestamp].initial;
          button.classList.remove("recordBtn2");
          btnfinal.classList.add("finalBtn2");          
      
          for (let i = 1; i <= 6; i++) {
              const currentVol = parseFloat(tankVolumes[i - 1]);
              const storageTank = parseFloat(storageRef[`tank${i}`]);
              const threshold = storageTank - (storageTank * 0.1);
              const loadval = currentVol* loadVolumes[i-1];
              const diff = (parseFloat(storageTank) - parseFloat(currentVol)).toFixed(2);
              const loadvaldif = diff* loadVolumes[i-1];
              // console.log(storageTank);
              // console.log(threshold);
              blinkMessages[i-1] = [`${currentVol}`,`${diff}`];
              blinkMessages2[i-1] = [`${loadval}`,`${loadvaldif}`];
      
              if (currentVol < threshold) {
                // console.log(`Warning: Tank ${i} volume (${currentVol.toFixed(2)}) is below 10% of initial (${storageTank.toFixed(2)})`);
                dangers[i-1].classList.add("blink");
                tanks[i-1].classList.add("blink");
                isBlinking[i - 1] = true;
                startSharedBlinking();
              }
              else{
                dangers[i-1].classList.remove("blink");
                tanks[i-1].classList.remove("blink");
                stopBlinking(i - 1);
              }
          }
      }
      else{
        for (let i = 1; i <= 6; i++) {
          stopBlinking(i - 1);
        }
        button.classList.add("recordBtn2");
        btnfinal.classList.remove("finalBtn2");
        for (let i = 1; i <= 6; i++) {
          dangers[i-1].classList.remove("blink");
          tanks[i-1].classList.remove("blink");
        }
        tank1.innerText = parseFloat(tankvalFP).toFixed(2);
        tank2.innerText = parseFloat(tankvalMP).toFixed(2);
        tank3.innerText = parseFloat(tankvalAP).toFixed(2);
        tank4.innerText = parseFloat(tankvalFS).toFixed(2);
        tank5.innerText = parseFloat(tankvalMS).toFixed(2);
        tank6.innerText = parseFloat(tankvalAS).toFixed(2);
        load1.innerText = load1l;
        load2.innerText = load2l;
        load3.innerText = load3l;
        load4.innerText = load4l;
        load5.innerText = load5l;
        load6.innerText = load6l;
      }
      load.innerText = (
        parseFloat(load1l) +
        parseFloat(load2l) +
        parseFloat(load3l) +
        parseFloat(load4l) +
        parseFloat(load5l) +
        parseFloat(load6l)
      ).toFixed(2);
    }).catch(error => {
        console.error("Error fetching data from Firebase:", error);
    });
}, 1000);
function showAlert(title, message, info = "") {
  const alertEl = document.getElementById("custom-alert");
  const alertTitle = document.getElementById("alert-title");
  const alertMsg = document.getElementById("alert-message");
  const alertInfo = document.getElementById("alert-info");
  const alertBtn = document.getElementById("alert-ok");

  alertTitle.innerText = title;
  alertMsg.innerText = message;
  alertInfo.innerText = info;

  // Hide info if not provided
  alertInfo.style.display = info ? "block" : "none";

  alertEl.classList.remove("hidden");

  alertBtn.onclick = () => {
    alertEl.classList.add("hidden");
  };
}
function closeAlert() {
  document.getElementById("custom-alert").classList.add("hidden");
}
document.getElementById('record').addEventListener('click', sendinitToStorage);
document.getElementById('recordin').addEventListener('click', sendinterToStorage);
document.getElementById('final').addEventListener('click', sendfinalToStorage);
async function sendinitToStorage() {
  const dbRef = ref(database,`/realtime/`);
  const dbRefinit = ref(database,`/`);
  try {
    const snapshot = await get(dbRef, '/');
    const snapshotinit = await get(dbRefinit, '/');
    if (snapshot.exists()) {
      const data = snapshot.val();
      const datainit = snapshotinit.val();
      console.log(data)

      // Generate timestamp
      const now = new Date();
      const date = now.toLocaleDateString('en-GB').split('/').join('-'); // DD-MM-YYYY
      const time = now.toTimeString().split(' ')[0].split(':').join('-');; // HH:MM:SS

      const timestamp = `${date}-${time}`;
      const check_timestamp = datainit.parameter.initial;

      if (check_timestamp != "0" ) {
        showAlert("Notification",`Initial have been setup on ${check_timestamp}`,"if survey has ended please click final button");
        return;
      }

      // Save the timestamp to 'realtime/initial' for future use
      await set(ref(database, 'parameter/initial'), timestamp);

      const storagePath = `storage/${timestamp}`;
      await set(ref(database, storagePath), {
        initial: {
          loc:{
            lat: data.realtime.loc.lat,
            lon: data.realtime.loc.lon
          },
          timestamp: timestamp,
          After: data.realtime.sealevel.After,
          Forward: data.realtime.sealevel.Forward,
          Middle: data.realtime.sealevel.Middle,
          tank1: data.realtime.tank1.heigth,
          tank2: data.realtime.tank2.heigth,
          tank3: data.realtime.tank3.heigth,
          tank4: data.realtime.tank4.heigth,
          tank5: data.realtime.tank5.heigth,
          tank6: data.realtime.tank6.heigth
        }
      });
      await set(ref(database, 'parameter/final'), "0");
      console.log('Initial data sent successfully!');
      
      showAlert("Notification","Data sent to /storage/" + timestamp);
    } else {
      showAlert("Error","No data found at /realtime/realtime");
    }
  } catch (error) {
    console.error("Error:", error);
    showAlert("Error", error.message);
  }
}
async function sendfinalToStorage() {
  const dbRef = ref(database,`/realtime/`);
  const dbRefinit = ref(database,`/`);
  try {
    const snapshot = await get(dbRef, '/');
    const snapshotinit = await get(dbRefinit, '/');
    if (snapshot.exists()) {
      const data = snapshot.val();
      const datainit = snapshotinit.val();
      const timestamp = datainit.parameter.initial;

      if (!timestamp || timestamp === "0") {
        showAlert("Notification","Initial never been set up.","please start survey with click initial button");
        return;
      }
      const now = new Date();
      const date = now.toLocaleDateString('en-GB').split('/').join('-'); // DD-MM-YYYY
      const time = now.toTimeString().split(' ')[0].split(':').join('-');; // HH:MM:SS

      const timestamps = `${date}-${time}`;
      const storagePath = `storage/${timestamp}`;
      await set(ref(database, storagePath + '/final'), {
        After: data.realtime.sealevel.After,
        Forward: data.realtime.sealevel.Forward,
        Middle: data.realtime.sealevel.Middle,
        loc:{
          lat: data.realtime.loc.lat,
          lon: data.realtime.loc.lon
        },
        tank1: data.realtime.tank1.heigth,
        tank2: data.realtime.tank2.heigth,
        tank3: data.realtime.tank3.heigth,
        tank4: data.realtime.tank4.heigth,
        tank5: data.realtime.tank5.heigth,
        tank6: data.realtime.tank6.heigth,
        timestamp: timestamps
      });

      // Reset realtime/initial to "0"
      await set(ref(database, 'parameter/initial'), "0");
      await set(ref(database, 'parameter/final'), timestamp);

      console.log('Final data sent and initial reset!');
      showAlert("Notification","Final data sent to /storage/" + timestamp + "/final");
    } else {
      showAlert("Error","No data found at /realtime");
    }
  } catch (error) {
    console.error("Error:", error);
    showAlert("Error: " , error.message);
  }
}
async function sendinterToStorage() {
  const dbRef = ref(database,`/realtime/`);
  const dbRefinit = ref(database,`/`);
  try {
    const snapshot = await get(dbRef, '/');
    if (snapshot.exists()) {
      const data = snapshot.val();
      const snapshotinit = await get(dbRefinit, '/');
      const datainit = snapshotinit.val();
      const timestamp = datainit.parameter.initial;
      
      // const timestamp = data.initial;

      if (!timestamp || timestamp === "0") {
        showAlert("Notification","Initial never been set up.","please start survey with click initial button");
        return;
      }

      // const storageBasePath = ref(dbstore,`/${timestamp}`);
      const dbstore = ref(database,`/storage/${timestamp}`);
      const interSnap = await get(dbstore,`/${timestamp}`);
      let interCount = 0;

      if (interSnap.exists()) {
        const storageData = interSnap.val();
        const interKeys = Object.keys(storageData).filter(key => key.startsWith("inter"));
        console.log(storageData,interKeys)
        interCount = interKeys.length;
      }
      const count = interCount+1;
      const newInterPath = `/storage/${timestamp}/inter${count}`;
      const now = new Date();
      const date = now.toLocaleDateString('en-GB').split('/').join('-'); // DD-MM-YYYY
      const time = now.toTimeString().split(' ')[0].split(':').join('-');; // HH:MM:SS

      const timestamps = `${date}-${time}`;
      await set(ref(database, newInterPath), {
        After: data.realtime.sealevel.After,
        Forward: data.realtime.sealevel.Forward,
        Middle: data.realtime.sealevel.Middle,
        loc:{
          lat: data.realtime.loc.lat,
          lon: data.realtime.loc.lon
        },
        tank1: data.realtime.tank1.heigth,
        tank2: data.realtime.tank2.heigth,
        tank3: data.realtime.tank3.heigth,
        tank4: data.realtime.tank4.heigth,
        tank5: data.realtime.tank5.heigth,
        tank6: data.realtime.tank6.heigth,
        timestamp: timestamps
      });

      console.log(`Intermediate data saved to ${newInterPath}`);
      showAlert("Notification","Intermediate data sent to /" + newInterPath);
    } else {
      showAlert("Error","No data found at /realtime");
    }
  } catch (error) {
    console.error("Error:", error);
    showAlert("Error: " , error.message);
  }
}
async function loadTimestamps() {
  const dbRef = ref(database);
  const snapshot = await get(child(dbRef, "storage"));
  if (snapshot.exists()) {
    const storageData = snapshot.val();
    const select = document.getElementById("timestampSelect");
    select.innerHTML = "";
    Object.keys(storageData).forEach((timestamp) => {
      const option = document.createElement("option");
      option.value = timestamp;
      option.textContent = timestamp;
      select.appendChild(option);
    });
  }
}
document.getElementById("exportBtn").addEventListener("click", async () => {
  const db = getDatabase();
  const storageRef = ref(db, "storage");
  const snapshot = await get(storageRef);

  if (snapshot.exists()) {
    const timestamps = Object.keys(snapshot.val());
    const select = document.getElementById("timestampSelect");
    select.innerHTML = "";
    timestamps.forEach((time) => {
      const opt = document.createElement("option");
      opt.value = time;
      opt.textContent = time;
      select.appendChild(opt);
    });
  }
});
document.getElementById("calculateBtn").addEventListener("click", runCalculations);
async function runCalculations() {
  const timestamp = document.getElementById("timestampSelect").value;
  const db = getDatabase();
  const path = `storage/${timestamp}`;
  const snapshot = await get(ref(db, path));

  if (!snapshot.exists()) {
    console.error("Timestamp data not found.");
    return;
  }

  const rawConditions = Object.keys(snapshot.val());
  const initial = rawConditions.find(c => c === 'initial');
  const final = rawConditions.find(c => c === 'final');
  const intermediates = rawConditions
    .filter(c => /^inter\d+$/.test(c))
    .sort((a, b) => parseInt(a.replace("inter", "")) - parseInt(b.replace("inter", "")));

  const conditions = [
    ...(initial ? [initial] : []),
    ...intermediates,
    ...(final ? [final] : []),
  ];

  const results = {};

  for (const condition of conditions) {
    console.log(`Calculating ${condition} for ${timestamp}`);
    const result = await calculateFromFirebase(path, condition);
    if (!result) continue;

    for (const [metric, value] of Object.entries(result)) {
      if (!results[metric]) results[metric] = {};
      results[metric][condition] = value;
    }
  }

  // Load the Excel template from the public folder
  const response = await fetch("template.xlsx"); // adjust path as needed
  const arrayBuffer = await response.arrayBuffer();

  const workbook = new window.ExcelJS.Workbook();
  await workbook.xlsx.load(arrayBuffer);
  const worksheet = workbook.getWorksheet(1); // or use getWorksheet('Sheet Name')

  // Write data to E10–E49 and G10–G49
  const metricKeys = Object.keys(results);
  for (let i = 0; i < 40; i++) {
    const metric = metricKeys[i];
    if (!metric) continue;

    const row = 10 + i;
    const initialValue = results[metric]?.initial;
    const finalValue = results[metric]?.final;

    if (initialValue !== undefined) worksheet.getCell(`E${row}`).value = parseFloat(initialValue);
    if (finalValue !== undefined) worksheet.getCell(`G${row}`).value = parseFloat(finalValue);
  }

  // Write Net Displacement (column F)
  const initialNetDispl = results["Net_displacement"]?.initial;
  const finalNetDispl = results["Net_displacement"]?.final;

  if (initialNetDispl !== undefined) worksheet.getCell("F49").value = parseFloat(initialNetDispl);
  if (finalNetDispl !== undefined) worksheet.getCell("F50").value = parseFloat(finalNetDispl);

  // Final - Initial Difference
  if (initialNetDispl !== undefined && finalNetDispl !== undefined) {
    worksheet.getCell("F51").value = parseFloat(finalNetDispl) - parseFloat(initialNetDispl);
  }

  // Extract Date and Time from Firebase RTDB
  function extractDateTime(customTimestamp) {
    // Split the timestamp into components
    const [day, month, year, hour, minute, second] = customTimestamp.split("-");
  
    // Create a new Date object from the components
    const date = new Date(`${year}-${month}-${day}T${hour}:${minute}:${second}`);
  
    // Return the formatted date and time
    const dateStr = date.toLocaleDateString();  // e.g. "4/20/2025"
    const timeStr = date.toLocaleTimeString();  // e.g. "8:22:55 PM"
    return { dateStr, timeStr };
  }
  function extractfinalDateTime(customTimestamp) {
    // Split the timestamp into components
    const [day, month, year, hour, minute, second] = customTimestamp.split("-");
  
    // Create a new Date object from the components
    const date = new Date(`${year}-${month}-${day}T${hour}:${minute}:${second}`);
  
    // Return the formatted date and time
    const fdateStr = date.toLocaleDateString();  // e.g. "4/20/2025"
    const ftimeStr = date.toLocaleTimeString();  // e.g. "8:22:55 PM"
    return { fdateStr, ftimeStr };
  }

  const snapshotData = snapshot.val();

  if (snapshotData.initial?.timestamp) {
    const { dateStr, timeStr } = extractDateTime(snapshotData.initial.timestamp);
    worksheet.getCell("E8").value = dateStr;
    worksheet.getCell("F8").value = timeStr.split('.').join(':');
    worksheet.getCell("E9").value = snapshotData.initial.loc.lat;
    worksheet.getCell("F9").value = snapshotData.initial.loc.lon;
  }

  if (snapshotData.final?.timestamp) {
    const { dateStr, timeStr } = extractDateTime(snapshotData.final.timestamp);
    worksheet.getCell("G8").value = dateStr;
    worksheet.getCell("H8").value = timeStr.split('.').join(':');
    worksheet.getCell("G9").value = snapshotData.final.loc.lat;
    worksheet.getCell("H9").value = snapshotData.final.loc.lon;
  }

  // Export with preserved formatting
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  const { dateStr, timeStr } = extractDateTime(snapshotData.initial.timestamp);
  link.download = `Draft_Report_${dateStr}-${timeStr.split('.').join('_')}.xlsx`;
  link.click();
  
  // Optionally close modal after calculation
  async function loadTemplate(url) {
    const response = await fetch(url);
    const htmlText = await response.text();
    const container = document.createElement('div');
    container.innerHTML = htmlText;
    // document.body.appendChild(container); // Or keep it off-screen if needed
    return container;
  }
  function populateTemplate(container) {
    // Fill in simple values
    // const { indateStr, intimeStr } = extractDateTime(snapshotData.initial.timestamp);
    const { dateStr, timeStr } = extractDateTime(snapshotData.initial.timestamp);
    container.querySelector('#initial-date').textContent = dateStr;
    container.querySelector('#initial-time').textContent = timeStr.split('.').join(':');
    container.querySelector('#initial-lat').textContent = (parseFloat(snapshotData.initial.loc.lat)).toFixed(5);
    container.querySelector('#initial-lon').textContent = (parseFloat(snapshotData.initial.loc.lon)).toFixed(5);
    container.querySelector('#initial-FP').textContent = results["Forward_port"]?.initial;
    container.querySelector('#initial-FS').textContent = results["Forward_starboard"]?.initial;
    container.querySelector('#initial-FM').textContent = results["Forward_Mean"]?.initial;
    container.querySelector('#initial-FSC').textContent = results["Forward_correction"]?.initial;
    container.querySelector('#initial-FDC').textContent = results["Forward_Draft"]?.initial;
    container.querySelector('#initial-AP').textContent = results["After_port"]?.initial;
    container.querySelector('#initial-AS').textContent = results["After_starboard"]?.initial;
    container.querySelector('#initial-AM').textContent = results["After_mean"]?.initial;
    container.querySelector('#initial-ASC').textContent = results["After_correction"]?.initial;
    container.querySelector('#initial-ADC').textContent = results["After_Draft"]?.initial;
    container.querySelector('#initial-MP').textContent = results["Middle_port"]?.initial;
    container.querySelector('#initial-MS').textContent = results["Middle_starboard"]?.initial;
    container.querySelector('#initial-MM').textContent = results["Middle_mean"]?.initial;
    container.querySelector('#initial-MC').textContent = results["Middle_correction"]?.initial;
    container.querySelector('#initial-MDC').textContent = results["Middle_Draft"]?.initial;
    container.querySelector('#initial-MD').textContent = results["Mean_draft"]?.initial;
    container.querySelector('#initial-MOM').textContent = results["Mean_ofMean"]?.initial;
    container.querySelector('#initial-DC').textContent = results["Draft_corrected"]?.initial;
    container.querySelector('#initial-dis').textContent = results["Displacement"]?.initial;
    container.querySelector('#initial-trimC').textContent = results["Trim_correction"]?.initial;
    container.querySelector('#initial-Ftrim').textContent = results["First_correction"]?.initial;
    container.querySelector('#initial-Strim').textContent = results["Second_correction"]?.initial;
    container.querySelector('#initial-trim').textContent = results["Trim"]?.initial;
    container.querySelector('#initial-TPC').textContent = results["TPC"]?.initial;
    container.querySelector('#initial-LCF').textContent = results["LCF"]?.initial;
    container.querySelector('#initial-DMTC').textContent = results["DMTC"]?.initial;
    container.querySelector('#initial-LBP').textContent = results["LBP"]?.initial;
    container.querySelector('#initial-DisTrim').textContent = results["Displacement_correction_trim"]?.initial;
    container.querySelector('#initial-DisList').textContent = results["Displacement_correction_list"]?.initial;
    container.querySelector('#initial-Dens').textContent = results["Observed_density"]?.initial;
    container.querySelector('#initial-DensC').textContent = results["Density_correction"]?.initial;
    container.querySelector('#initial-DisDens').textContent = results["Displacement_correction_density"]?.initial;
    container.querySelector('#initial-weight').textContent = results["Deductible_weight"]?.initial;
    container.querySelector('#initial-BW').textContent = results["Ballast_water"]?.initial;
    container.querySelector('#initial-FW').textContent = results["Fresh_water"]?.initial;
    container.querySelector('#initial-foil').textContent = results["Fuel_oil"]?.initial;
    container.querySelector('#initial-doil').textContent = results["Diesel_oil"]?.initial;
    container.querySelector('#initial-lo').textContent = results["Others"]?.initial;
    container.querySelector('#initial-NetDis').textContent = results["Net_displacement"]?.initial;
    container.querySelector('#initial-NetDis2').textContent = results["Net_displacement"]?.initial;
    const { fdateStr, ftimeStr } = extractfinalDateTime(snapshotData.final.timestamp);
    container.querySelector('#final-date').textContent = fdateStr;
    container.querySelector('#final-time').textContent = ftimeStr.split('.').join(':');
    container.querySelector('#final-lat').textContent = (parseFloat(snapshotData.final.loc.lat)).toFixed(5);
    container.querySelector('#final-lon').textContent = (parseFloat(snapshotData.final.loc.lon)).toFixed(5);
    container.querySelector('#final-FP').textContent = results["Forward_port"]?.final;
    container.querySelector('#final-FS').textContent = results["Forward_starboard"]?.final;
    container.querySelector('#final-FM').textContent = results["Forward_Mean"]?.final;
    container.querySelector('#final-FSC').textContent = results["Forward_correction"]?.final;
    container.querySelector('#final-FDC').textContent = results["Forward_Draft"]?.final;
    container.querySelector('#final-AP').textContent = results["After_port"]?.final;
    container.querySelector('#final-AS').textContent = results["After_starboard"]?.final;
    container.querySelector('#final-AM').textContent = results["After_mean"]?.initial;
    container.querySelector('#final-ASC').textContent = results["After_correction"]?.final;
    container.querySelector('#final-ADC').textContent = results["After_Draft"]?.final;
    container.querySelector('#final-MP').textContent = results["Middle_port"]?.final;
    container.querySelector('#final-MS').textContent = results["Middle_starboard"]?.final;
    container.querySelector('#final-MM').textContent = results["Middle_mean"]?.final;
    container.querySelector('#final-MC').textContent = results["Middle_correction"]?.final;
    container.querySelector('#final-MDC').textContent = results["Middle_Draft"]?.final;
    container.querySelector('#final-MD').textContent = results["Mean_draft"]?.final;
    container.querySelector('#final-MOM').textContent = results["Mean_ofMean"]?.final;
    container.querySelector('#final-DC').textContent = results["Draft_corrected"]?.final;
    container.querySelector('#final-dis').textContent = results["Displacement"]?.final;
    container.querySelector('#final-trimC').textContent = results["Trim_correction"]?.final;
    container.querySelector('#final-Ftrim').textContent = results["First_correction"]?.final;
    container.querySelector('#final-Strim').textContent = results["Second_correction"]?.final;
    container.querySelector('#final-trim').textContent = results["Trim"]?.final;
    container.querySelector('#final-TPC').textContent = results["TPC"]?.final;
    container.querySelector('#final-LCF').textContent = results["LCF"]?.final;
    container.querySelector('#final-DMTC').textContent = results["DMTC"]?.final;
    container.querySelector('#final-LBP').textContent = results["LBP"]?.final;
    container.querySelector('#final-DisTrim').textContent = results["Displacement_correction_trim"]?.final;
    container.querySelector('#final-DisList').textContent = results["Displacement_correction_list"]?.final;
    container.querySelector('#final-Dens').textContent = results["Observed_density"]?.final;
    container.querySelector('#final-DensC').textContent = results["Density_correction"]?.final;
    container.querySelector('#final-DisDens').textContent = results["Displacement_correction_density"]?.final;
    container.querySelector('#final-weight').textContent = results["Deductible_weight"]?.final;
    container.querySelector('#final-BW').textContent = results["Ballast_water"]?.final;
    container.querySelector('#final-FW').textContent = results["Fresh_water"]?.final;
    container.querySelector('#final-foil').textContent = results["Fuel_oil"]?.final;
    container.querySelector('#final-doil').textContent = results["Diesel_oil"]?.final;
    container.querySelector('#final-lo').textContent = results["Others"]?.final;
    container.querySelector('#final-NetDis').textContent = results["Net_displacement"]?.final;
    container.querySelector('#final-NetDis2').textContent = results["Net_displacement"]?.final;
    container.querySelector('#total-cargo').textContent = ((results["Net_displacement"]?.final)-(results["Net_displacement"]?.initial)).toFixed(2);
  
  }
  function exportToPDF(container, filename) {
    const opt = {
      margin: 10,
      filename: filename,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      pagebreak: { mode: ['avoid-all', 'css', 'legacy'] } 
    };
    html2pdf().set(opt).from(container).save(filename);
  }
  async function generatePDFReport() {
    const container = await loadTemplate('template.html');
    populateTemplate(container);
    exportToPDF(container, `Draft_Report_${dateStr}-${timeStr.split('.').join('_')}.pdf`);
  }
  generatePDFReport();
  // container.style.display = 'none';
  const modal = bootstrap.Modal.getInstance(document.getElementById('exportModal'));
  modal.hide();
}
async function calculateFromFirebase(select, condition) {
  const dbRef = ref(database);
  try {
    const snapshot = await get(child(dbRef, '/'));
    const snapshot2 = await get(child(dbRef, select));

    if (!snapshot.exists() || !snapshot2.exists()) return;

    const data = snapshot.val();
    const data2 = snapshot2.val();
    const draftParam = (condition === "final") ? data.parameter.draft.final : data.parameter.draft.initial;

    const LBP = parseFloat(data.parameter.LBP);
    const LFi = parseFloat(data.parameter.LF);
    const LAi = parseFloat(data.parameter.LA);
    const draftData = data2[condition];

    const fwdPort = parseFloat(draftData.Forward.port);
    const fwdStbd = parseFloat(draftData.Forward.stbd);
    const aftPort = parseFloat(draftData.After.port);
    const aftStbd = parseFloat(draftData.After.stbd);
    const midPort = parseFloat(draftData.Middle.port);
    const midStbd = parseFloat(draftData.Middle.stbd);
    
    const denst = parseFloat(draftParam.denst);
    const foil  = parseFloat(draftParam.fo);
    const doil  = parseFloat(draftParam.do);
    const lo    = parseFloat(draftParam.lo);
    const fw    = parseFloat(draftParam.fw);
    const bw    = parseFloat(draftParam.bw);
    
    const LBM = LBP - LFi - LAi;
    const fwdMean = (fwdPort + fwdStbd) / 2;
    const aftMean = (aftPort + aftStbd) / 2;
    const midMean = (midPort + midStbd) / 2;
    const TrimA = aftMean - fwdMean;
    
    const fwdCorr = TrimA * LFi / LBM;
    const aftCorr = TrimA * LAi / LBM;
    const midCorr = TrimA * LFi / LBM;
    
    const corrFwdP = fwdMean + fwdCorr;
    const corrAftP = aftMean + aftCorr;
    const corrMidP = midMean + midCorr;
    
    const TrimR = corrAftP - corrFwdP;
    const meanFA = (corrFwdP + corrAftP) / 2;
    const MoM = (corrMidP + meanFA) / 2;
    const draftCorr = (corrMidP + MoM) / 2;
    const draftMTC1 = draftCorr+0.5;
    const draftMTC2 = draftCorr-0.5;
    const interpolate = await getInterpolatedDraftData(draftCorr);
    const interpolateMTC1 = await getInterpolatedDraftData(draftMTC1);
    const interpolateMTC2 = await getInterpolatedDraftData(draftMTC2);
        
    const displacement = interpolate.displ;
    const TPC =interpolate.TPC;
    const LCF = interpolate.LCF;
    // const displacement = displBot + (((draftCorr - draftBot) / (draftTop - draftBot)) * (displTop - displBot));
    // const TPC = tpcBot + (((draftCorr - draftBot) / (draftTop - draftBot)) * (tpcTop - tpcBot));
    // const LCF = lcfBot + (((draftCorr - draftBot) / (draftTop - draftBot)) * (lcfTop - lcfBot));

    const MTC1 = interpolateMTC1.MTC;
    const MTC2 = interpolateMTC2.MTC;
    const DMTC = MTC1-MTC2;

    const corr1 = (TrimR * 100 * TPC * LCF) / LBP;
    const corr2 = ((TrimR * TrimR) * (DMTC) * 50) / LBP;
    const corr = corr1 + corr2;
    const displCTrim = displacement + corr;

    const corrdens = displCTrim * ((denst - 1.025) / 1.025);
    const displCDenst = displCTrim + corrdens;

    const consum = foil + doil + lo + fw + bw;
    const Ndispl = displCDenst - consum;

    console.log(`[${select} - ${condition}] Displacement: ${Ndispl.toFixed(3)}`);
    return {
      Forward_port: fwdPort.toFixed(3),
      Forward_starboard: fwdStbd.toFixed(3),
      Forward_Mean: fwdMean.toFixed(3),
      Forward_correction: fwdCorr.toFixed(3),
      Forward_Draft: corrFwdP.toFixed(3),
      After_port: aftPort.toFixed(3),
      After_starboard: aftStbd.toFixed(3),
      After_mean: aftMean.toFixed(3),
      After_correction: aftCorr.toFixed(3),
      After_Draft: corrAftP.toFixed(3),
      Middle_port: midPort.toFixed(3),
      Middle_starboard: midStbd.toFixed(3),
      Middle_mean: midMean.toFixed(3),
      Middle_correction: midCorr.toFixed(3),
      Middle_Draft: corrMidP.toFixed(3),
      Mean_draft: meanFA.toFixed(3),
      Mean_ofMean: MoM.toFixed(3),
      Draft_corrected: draftCorr.toFixed(3),
      Displacement: displacement.toFixed(3),
      Trim_correction: corr.toFixed(3),
      First_correction: corr1.toFixed(3),
      Second_correction: corr2.toFixed(3),
      Trim: TrimR.toFixed(3),
      TPC: TPC.toFixed(3),
      LCF: LCF.toFixed(3),
      DMTC: DMTC.toFixed(3),
      LBP: LBP.toFixed(3),
      Displacement_correction_trim: displCTrim.toFixed(3),
      Displacement_correction_list: displCTrim.toFixed(3),
      Observed_density: denst.toFixed(3),
      Density_correction: corrdens.toFixed(3),
      Displacement_correction_density: displCDenst.toFixed(3),
      Deductible_weight: consum.toFixed(3),
      Ballast_water: bw.toFixed(3),
      Fresh_water: fw.toFixed(3),
      Fuel_oil: foil.toFixed(3),
      Diesel_oil: doil.toFixed(3),
      Others: lo.toFixed(3),
      Net_displacement: Ndispl.toFixed(3)
    };
  } catch (error) {
    console.error(error);
  }
}
function interpolateAll(interpolData, draft) {
  const points = Object.values(interpolData).sort((a, b) => a.val - b.val);

  // Clamp below
  if (draft <= points[0].val) {
    return { ...points[0], val: draft };
  }

  // Clamp above
  if (draft >= points[points.length - 1].val) {
    return { ...points[points.length - 1], val: draft };
  }

  // Interpolate between two known points
  for (let i = 0; i < points.length - 1; i++) {
    const lower = points[i];
    const upper = points[i + 1];

    if (draft >= lower.val && draft <= upper.val) {
      const ratio = (draft - lower.val) / (upper.val - lower.val);
      const result = {};
      for (const key in lower) {
        if (key === "val") {
          result[key] = draft;
        } else {
          result[key] = lower[key] + ratio * (upper[key] - lower[key]);
        }
      }
      return result;
    }
  }

  return null; // fallback (shouldn't hit this line)
}
async function fetchInterpolData() {
  const dbRef = ref(database);
  try {
    const snapshot = await get(child(dbRef, "parameter/interpol"));
    if (snapshot.exists()) {
      console.log(snapshot.val());
      return snapshot.val();
    } else {
      console.warn("No data available");
      return null;
    }
  } catch (error) {
    console.error("Error fetching data:", error);
    return null;
  }
}
async function getInterpolatedDraftData(draft) {
  const interpol = await fetchInterpolData();
  if (!interpol) return null;

  return interpolateAll(interpol, draft); // Function from earlier
}