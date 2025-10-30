// Arduino Nano code to interface 6 HC-SR04 modules with one shared trigger pin
#include <TinyGPSPlus.h>
#include <SoftwareSerial.h>

#define SHARED_TRIGGER_PIN 2 // Shared trigger pin for all HC-SR04 modules
// const int echoPins[] = {3, 4, 5, 6, 7, 8}; // Echo pins for each HC-SR04 module
// const int echoPins[] = {3, 5, 7, 4, 6, 8}; // Echo pins for each HC-SR04 module
const int echoPins[] = {4, 6, 8, 3, 5, 7}; // Echo pins for each HC-SR04 module
// const int echoPins[] = {3, 4,3, 4}; // Echo pins for each HC-SR04 module
const int numSensors = sizeof(echoPins) / sizeof(echoPins[0]);

// Array to store measured distances
float distances[numSensors];
float avg_distance;
float sea[numSensors];
double latitude,longitude;
float correction_tank1 = 6.4;
float correction_tank2 = 7;

// SoftwareSerial setup for TX2 and RX2
static const int RXPin = 10, TXPin = 9;
static const uint32_t GPSBaud = 9600;
#define TX2 12
#define RX2 11
// SoftwareSerial gpsSerial(RXPin, TXPin);
SoftwareSerial ss(RXPin, TXPin);
SoftwareSerial softSerial(TX2, RX2);
TinyGPSPlus gps;

void measureDistances() {
  for (int i = 0; i < numSensors; i++) {
    digitalWrite(SHARED_TRIGGER_PIN, HIGH);
    delayMicroseconds(10);  // Trigger the sensor
    digitalWrite(SHARED_TRIGGER_PIN, LOW);

    unsigned long duration = pulseIn(echoPins[i], HIGH, 25000);
    float raw = (duration > 0) ? (duration * 0.034 / 2.0) : -1;
    if(i ==0){
      raw+=0.0;
    }else if(i ==1){
      raw+=0.6;
    }else if(i ==2){
      raw+=0.5;
    }else if(i==3){
      raw+=0.6;
    }else if(i==4){
      raw+=0.3;
    }else if(i==5){
      raw+=0.6;
    }
    if(i==0||i==1){
      distances[i] =  correction_tank1-raw ;
    }
    else{
      distances[i] = correction_tank2- raw;
    }
    // if (raw >= correction_tank){
    //   raw = correction_tank;
    // }
    // distances[i] = raw;
    if(distances[i]<=0.0){
      distances[i] = 0.0;
    }
    if(distances[i]>=6.4){
      distances[i] = 0.0;
    }
    // Serial.print("Raw"+String(i+1)+":"+raw+" ");
    // distances[i] = raw - offset_sea;
    delay(100); // Allow some time between measurements
  }
  // for (int i = 0; i < numSensors; i++) {
  //   digitalWrite(SHARED_TRIGGER_PIN, HIGH);
  //   delayMicroseconds(10);  // Trigger the sensor
  //   digitalWrite(SHARED_TRIGGER_PIN, LOW);

  //   unsigned long duration = pulseIn(echoPins[i], HIGH, 25000);
  //   float raw = (duration > 0) ? (duration * 0.034 / 2.0) : -1;
  //   // if(i==0||i==1){
  //   //   continue;
  //   // }
  //     // Serial.print("Raw"+String(i+1)+":"+raw+" ");
  //   if(i ==0){
  //     raw+=0.0;
  //   }else if(i ==1){
  //     raw+=0.6;
  //   }else if(i ==2){
  //     raw+=0.8;
  //   }else if(i==3){
  //     raw+=0.0;
  //   }else if(i==4){
  //     raw+=0.3;
  //   }else if(i==5){
  //     raw+=0.6;
  //   }
  //   // Serial.print("Raw"+String(i)+":"+raw+" ");
  //   // if (raw >= correction_tank){
  //   //   raw = correction_tank;
  //   // }
  //   distances[i] = raw;
  //   // if(i==0||i==1){
  //   //   distances[i] =  correction_tank1-raw ;
  //   // }
  //   // else{
  //   //   distances[i] = correction_tank2- raw;
  //   // }
  //   // Serial.print("Raw");
  //   // Serial.print(i+1);
  //   // Serial.print(":");
  //   // Serial.print(distances[i]);
  //   // Serial.print(" ");
  //   // if(distances[i]<=0.0){
  //   //   distances[i] = 0.0;
  //   // }
  //   // if(distances[i]>=6.4){
  //   //   distances[i] = 0.0;
  //   // }
  //   // Serial.print("Raw"+String(i)+":"+distances[i]+" ");
    
    
  //   delay(200); // Allow some time between measurements
  // }
    // Serial.println();
}
void sendDistances() {
  // Send data to other Arduino Nano
  // softSerial.print("Distances: ");
  // avg_distance = 0;
  for (int x = 1; x <= numSensors; x++) {
    Serial.print("Tank"+String(x)+":"+distances[x-1]);
  //   avg_distance += distances[i];
  //   // softSerial.print(distances[i]);
  //   // if (i < numSensors - 1) softSerial.print(", ");
  }
  Serial.print("lat:");
  Serial.print(latitude, 6);
  Serial.print("lng:");
  Serial.print(longitude, 6);
  for (int y = 1; y <= numSensors; y++) {
    Serial.print("Sea"+String(y)+":"+sea[y-1]);
  //   avg_distance += distances[i];
  //   // softSerial.print(distances[i]);
  //   // if (i < numSensors - 1) softSerial.print(", ");
  }
  // avg_distance = avg_distance /6;
  // softSerial.print(avg_distance);
  Serial.println();
}
float extractValue(String data, String startDelimiter, String endDelimiter) {
  int startIndex = data.indexOf(startDelimiter) + startDelimiter.length();
  int endIndex = data.indexOf(endDelimiter);
  String valueString = data.substring(startIndex, endIndex);
  return valueString.toFloat();
}
void parseData(String data) {
  sea[0] = extractValue(data, "Sea1:","Sea2");
  sea[1] = extractValue(data, "Sea2:","Sea3");
  sea[2] = extractValue(data, "Sea3:","Sea4");
  sea[3] = extractValue(data, "Sea4:","Sea5");
  sea[4] = extractValue(data, "Sea5:","Sea6");
  sea[5] = extractValue(data, "Sea6:","\n");
  // Serial.println(String(sea[0])+","+ String(sea[1])+","+ String(sea[2])+","+ String(sea[3])+","+ String(sea[4])+","+ String(sea[5]));
}
void setup() {
  Serial.begin(115200);
  // gpsSerial.begin(9600);
  ss.begin(GPSBaud);
  softSerial.begin(9600); // UART communication on SoftwareSerial
  pinMode(SHARED_TRIGGER_PIN, OUTPUT);
  for (int i = 0; i <= numSensors; i++) {
    pinMode(echoPins[i], INPUT);
    sea[i]=0.0;
  }
  digitalWrite(SHARED_TRIGGER_PIN, LOW); // Ensure trigger is low initially
  latitude = 0.0;
  longitude = 0.0;
  Serial.println("Starting....");
}

void loop() {
  unsigned long startTime = millis(); // Record the start time
  // bool gpsDataHandled = false;       // Flag to track if GPS data is processed
  // Process GPS data for up to 2 seconds
  latitude = 0.0;
  longitude = 0.0;
  ss.listen();
  delay(100);
  while (ss.available() > 0){
    if (gps.encode(ss.read())){
      latitude = gps.location.lat();
      longitude = gps.location.lng();
      delay(100);
      
      // displayInfo();
      // Serial.println(latitude,6);
      // Serial.println(longitude,6);
      break;
    }
  }
  if (latitude != 0.0 && longitude != 0.0){
    // Serial.println("masuk");
    softSerial.listen();
    measureDistances();
      delay(100);
      unsigned long startTimeser = millis();
      String receivedData = "";
      while (millis() - startTimeser < 1000) {
        if (softSerial.available()) {
          // Serial.println("Serial Connected...");
          receivedData = softSerial.readStringUntil('\n');
          if (receivedData.length()>20){
            parseData(receivedData);
            break;
          }
        }
        // delay(100);
      }
      sendDistances(); 
      delay(100);
  }
  // delay(500); // Wait for a while before next measurement
}
void displayInfo()
{
  Serial.print(F("Location: ")); 
  if (gps.location.isValid())
  {
    Serial.print(gps.location.lat(), 6);
    Serial.print(F(","));
    Serial.print(gps.location.lng(), 6);
  }
  else
  {
    Serial.print(F("INVALID"));
  }

  Serial.print(F("  Date/Time: "));
  if (gps.date.isValid())
  {
    Serial.print(gps.date.month());
    Serial.print(F("/"));
    Serial.print(gps.date.day());
    Serial.print(F("/"));
    Serial.print(gps.date.year());
  }
  else
  {
    Serial.print(F("INVALID"));
  }

  Serial.print(F(" "));
  if (gps.time.isValid())
  {
    if (gps.time.hour() < 10) Serial.print(F("0"));
    Serial.print(gps.time.hour());
    Serial.print(F(":"));
    if (gps.time.minute() < 10) Serial.print(F("0"));
    Serial.print(gps.time.minute());
    Serial.print(F(":"));
    if (gps.time.second() < 10) Serial.print(F("0"));
    Serial.print(gps.time.second());
    Serial.print(F("."));
    if (gps.time.centisecond() < 10) Serial.print(F("0"));
    Serial.print(gps.time.centisecond());
  }
  else
  {
    Serial.print(F("INVALID"));
  }

  Serial.println();
}
