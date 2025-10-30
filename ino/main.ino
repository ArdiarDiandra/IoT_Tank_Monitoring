#include <Arduino.h>
//Wi-fi Setup
#include <WiFi.h>
#include <Firebase_ESP_Client.h>

// Provide the token generation process info.
#include <addons/TokenHelper.h>

// Provide the RTDB payload printing info and other helper functions.
#include <addons/RTDBHelper.h>

#include <Wire.h>
#include <LSM303.h>

LSM303 compass;


// Replace with your Wi-Fi credentials
const char* ssid = "ship-monit";
const char* password = "itssurabaya";
int successCount = 0;
int errorCount = 0;

// Replace with your Firebase project credentials
#define FIREBASE_HOST "https://ship-monitoring-its-default-rtdb.asia-southeast1.firebasedatabase.app/"
#define FIREBASE_AUTH "AIzaSyAYYuIKt8QEDSOL0OPXibt3Ev2hRU2rTcU"
#define USER_EMAIL "admin@gmail.com"
#define USER_PASSWORD "admin123"

FirebaseData firebaseData;
FirebaseAuth auth;
FirebaseConfig config;
FirebaseJson json;

unsigned long sendDataPrevMillis = 0;
int status_parse = 0;
int16_t mx, my, mz;
float heading;

float tank1, tank2, tank3, tank4, tank5, tank6, lat, lng;
float sea[6];
int width , length;
int paket = 0;

// Define GPS SoftwareSerial pins
#define RXD2 16
#define TXD2 17

void send2cloudjson(){
  String parentPath = "realtime";

  json.set((parentPath+"/sealevel/Forward/port").c_str(),String(sea[0]));
  json.set((parentPath+"/sealevel/Forward/stbd").c_str(),String(sea[1]));
  json.set((parentPath+"/sealevel/Middle/port").c_str(),String(sea[2]));
  json.set((parentPath+"/sealevel/Middle/stbd").c_str(),String(sea[3]));
  json.set((parentPath+"/sealevel/After/port").c_str(),String(sea[4]));
  json.set((parentPath+"/sealevel/After/stbd").c_str(),String(sea[5]));
 
  json.set((parentPath+"/tank1/heigth").c_str(),String(tank1));
  json.set((parentPath+"/tank2/heigth").c_str(),String(tank2));
  json.set((parentPath+"/tank3/heigth").c_str(),String(tank3));
  json.set((parentPath+"/tank4/heigth").c_str(),String(tank4));
  json.set((parentPath+"/tank5/heigth").c_str(),String(tank5));
  json.set((parentPath+"/tank6/heigth").c_str(),String(tank6));
  
  json.set((parentPath+"/loc/lat").c_str(),String(lat,6));
  json.set((parentPath+"/loc/lon").c_str(),String(lng,6));
  json.set((parentPath+"/heading").c_str(),String(heading));
  // Serial.printf("Set json... %s\n", Firebase.RTDB.setJSON(&firebaseData, parentPath.c_str(), &json) ? "ok" : firebaseData.errorReason().c_str());
  bool result = Firebase.RTDB.setJSON(&firebaseData, parentPath.c_str(), &json);
  
  if (result) {
    successCount++;
    Serial.printf("Set json... ok (%d successes)\n", successCount);
  } else {
    errorCount++;
    Serial.printf("Set json... failed: %s (%d errors)\n", firebaseData.errorReason().c_str(), errorCount);
  }
    Serial.printf("(%d successes)\n", successCount);
    Serial.printf("(%d errors)\n", errorCount);
  delay(500);
}


float extractValue(String data, String startDelimiter, String endDelimiter) {
  int startIndex = data.indexOf(startDelimiter) + startDelimiter.length();
  int endIndex = data.indexOf(endDelimiter);
  String valueString = data.substring(startIndex, endIndex);
  return valueString.toFloat();
}

void parseData(String data) {
  // sea = extractValue(data, "Sea:","Tank1");
  tank1 = extractValue(data, "Tank1:", "Tank2");
  tank2 = extractValue(data, "Tank2:", "Tank3");
  tank3 = extractValue(data, "Tank3:", "Tank4");
  tank4 = extractValue(data, "Tank4:", "Tank5");
  tank5 = extractValue(data, "Tank5:", "Tank6");
  tank6 = extractValue(data, "Tank6:", "lat");
  lat = extractValue(data, "lat:", "lng");
  lng = extractValue(data, "lng:", "Sea1");
  sea[0] = extractValue(data, "Sea1:","Sea2");
  sea[1] = extractValue(data, "Sea2:","Sea3");
  sea[2] = extractValue(data, "Sea3:","Sea4");
  sea[3] = extractValue(data, "Sea4:","Sea5");
  sea[4] = extractValue(data, "Sea5:","Sea6");
  sea[5] = extractValue(data, "Sea6:","\n");
  Serial.println(String(tank1)+","+ String(tank2)+","+ String(tank3)+","+ String(tank4)+","+ String(tank5)+","+ String(tank6)+","+ String(lat)+","+ String(lng)+";");
}

void setup() {
  // Initialize serial ports
  Serial.begin(9600);    // UART for receiving data from another Arduino
  Serial2.begin(115200, SERIAL_8N1, RXD2, TXD2);
  Wire.begin();
  compass.init();
  compass.enableDefault();
  compass.m_min = (LSM303::vector<int16_t>){+275, +379, +285};
  compass.m_max = (LSM303::vector<int16_t>){+442, +496, +321};
  for(int i = 0;i<6;i++){
    sea[i]=0.0;
  }
  tank1 = 0.0;
  tank2 = 0.0;
  tank3 = 0.0;
  tank4 = 0.0;
  tank5 = 0.0;
  tank6 = 0.0;
  width = 10;
  length = 15;
  lat= 0.0;
  lng=0.0;

  // Connect to Wi-Fi
  WiFi.begin(ssid, password);
  Serial.print("Connecting to Wi-Fi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nConnected to Wi-Fi");

  // Initialize Firebase
  Serial.println("Setup Firebase");
  config.api_key = FIREBASE_AUTH;
  config.database_url = FIREBASE_HOST;
  auth.user.email = USER_EMAIL;
  auth.user.password = USER_PASSWORD;
  config.token_status_callback = tokenStatusCallback;
  firebaseData.setResponseSize(2048);

  Firebase.begin(&config, &auth);
  Firebase.reconnectWiFi(true);
  config.timeout.serverResponse = 10 * 1000;
}

void loop() {
  // Parse GPS data
  compass.read();
  heading =compass.heading((LSM303::vector<int>){0, 0, 1});
  // String dataPath = "/parameter/tank/";
  // Serial.printf(" %s\n", Firebase.RTDB.getInt(&firebaseData, F("/parameter/tank/width"), &width) ? String(width).c_str() : firebaseData.errorReason().c_str());
  // Serial.printf(" %s\n", Firebase.RTDB.getInt(&firebaseData, F("/parameter/tank/length"), &length) ? String(length).c_str() : firebaseData.errorReason().c_str());
  // if (Firebase.RTDB.getInt(firebaseData, dataPath+"width")) {
  //   if (firebaseData.dataType() == "int") {
  //     width = firebaseData.intData();
  //     // Serial.print("Value from Firebase: ");
  //     // Serial.println(value);
  //   }
  // String dataPath = "/parameter/tank/";
  // if (Firebase.RTDB.getInt(firebaseData, dataPath+"length")) {
  //   if (firebaseData.dataType() == "int") {
  //     height = firebaseData.intData();
  //     // Serial.print("Value from Firebase: ");
  //     // Serial.println(value);
  //   }
  // if (Serial2.available()) {
  //   String gpsData = Serial2.readStringUntil('\n');
  //   Serial.print(gpsData);
  //   parseGPSData(gpsData);
  // }
  Serial.print("Heading: ");
  Serial.print(heading);
  Serial.println(" degrees");
  // Read data from Serial0 (connected to another Arduino)
  String incomingData = "";
  unsigned long startTime = millis();
  while (millis() - startTime < 2000){
    if (Serial2.available() > 0) {
      incomingData = Serial2.readStringUntil('\n');
      // Serial.print(incomingData);
      if(incomingData.length()> 15){
        parseData(incomingData);
        status_parse = 1;
        break;
      }
    }
    else{
      status_parse = 0;
    }
  }
  // Serial.println(Firebase.ready());
    Serial.println(status_parse);
    // Serial.println(sendDataPrevMillis);
    if (Firebase.ready() && (millis() - sendDataPrevMillis > 500 || sendDataPrevMillis == 0 )&& status_parse == 1){
      sendDataPrevMillis = millis();
      send2cloudjson();
      status_parse = 0;
      Serial.println("Sucessfully Send to Firebase");
    }
  
  delay(1000); // Delay to reduce Firebase calls
}

