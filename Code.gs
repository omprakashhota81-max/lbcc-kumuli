const KEY = "LBCC_MATCHES";
const PIN_KEY = "LBCC_UPDATE_PIN";

function doGet(e) {
  const matches = JSON.parse(PropertiesService.getScriptProperties().getProperty(KEY) || "[]");
  const payload = JSON.stringify({matches: matches});
  const callback = e && e.parameter && e.parameter.callback;
  if (callback && /^[A-Za-z0-9_$]+$/.test(callback)) {
    return ContentService.createTextOutput(callback + "(" + payload + ");")
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(payload)
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents || "{}");
    const savedPin = PropertiesService.getScriptProperties().getProperty(PIN_KEY);
    if (!savedPin || data.pin !== savedPin) {
      return json_({ok:false, message:"Incorrect update PIN."});
    }
    if (!data.date || !data.time || !data.teamA || !data.teamB ||
        !["UPCOMING","LIVE","COMPLETED","POSTPONED"].includes(data.status)) {
      return json_({ok:false, message:"Missing or invalid fields."});
    }
    const matches = JSON.parse(PropertiesService.getScriptProperties().getProperty(KEY) || "[]");
    matches.push({
      date:String(data.date).slice(0,10),
      time:String(data.time).slice(0,5),
      teamA:String(data.teamA).slice(0,50),
      teamB:String(data.teamB).slice(0,50),
      status:data.status,
      note:String(data.note || "").slice(0,220),
      updatedAt:new Date().toISOString()
    });
    PropertiesService.getScriptProperties().setProperty(KEY, JSON.stringify(matches.slice(-100)));
    return json_({ok:true});
  } catch (err) {
    return json_({ok:false, message:"Unable to save update."});
  }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
