// Arduino Nano code to interface 6 HC-SR04 modules with one shared trigger pin
#include <SoftwareSerial.h>

#define SHARED_TRIGGER_PIN 2 // Shared trigger pin for all HC-SR04 modules
const int echoPins[] = {3, 4, 5, 6, 7, 8}; // Echo pins for each HC-SR04 module
const int numSensors = sizeof(echoPins) / sizeof(echoPins[0]);

// Array to store measured distances
float distances[numSensors];
float avg_distance;
float correction_tank = 8.1;
float offset_sea = 2.2;

// SoftwareSerial setup for TX2 and RX2
#define TX2 12
#define RX2 11
SoftwareSerial softSerial(TX2, RX2);


void measureDistances() {
  // // Trigger pulse for HC-SR04 modules
  // digitalWrite(SHARED_TRIGGER_PIN, HIGH);
  // delayMicroseconds(10);
  // digitalWrite(SHARED_TRIGGER_PIN, LOW);
  // delayMicroseconds(10);

  // // Measure distances for each sensor
  // for (int i = 0; i < numSensors; i++) {
  //   delayMicroseconds(100);
  //   unsigned long duration = pulseIn(echoPins[i], HIGH, 25000); // Timeout after 25ms
  //   distances[i] = (duration > 0) ? (duration * 0.034 / 2.0) : 0; // Calculate distance in cm
  // }
  for (int i = 0; i < numSensors; i++) {
    digitalWrite(SHARED_TRIGGER_PIN, HIGH);
    delayMicroseconds(10);  // Trigger the sensor
    digitalWrite(SHARED_TRIGGER_PIN, LOW);

    unsigned long duration = pulseIn(echoPins[i], HIGH, 25000);
    float raw = (duration > 0) ? (duration * 0.034 / 2.0) : -1;
    if(i ==1){
      raw+=0.1;
    }else if(i ==2){
      raw-=0.4;
    }else if(i==3){
      raw-=0.5;
    }else if(i==4){
      raw+=0.5;
    }else if(i==5){
      raw+=0.1;
    }
    // if (raw >= correction_tank){
    //   raw = correction_tank;
    // }
    distances[i] = correction_tank-(raw - offset_sea);
    if(distances[i]<=0.0){
      distances[i] = 0.0;
     }
    // Serial.print("Raw"+String(i+1)+":"+raw+" ");
    // distances[i] = raw - offset_sea;
    delay(100); // Allow some time between measurements
  }
}

void sendDistances() {
  // Send data to other Arduino Nano
  // softSerial.print("Distances: ");
  // avg_distance = 0;
  for (int i = 1; i <= numSensors; i++) {
    softSerial.print("Sea"+String(i)+":"+distances[i-1]);
    Serial.print("Sea"+String(i)+":"+distances[i-1]+" ");
  //   avg_distance += distances[i];
  //   // softSerial.print(distances[i]);
  //   // if (i < numSensors - 1) softSerial.print(", ");
  }
  // avg_distance = avg_distance /6;
  // softSerial.print(avg_distance);
  softSerial.println();
}

void setup() {
  Serial.begin(9600);
  softSerial.begin(9600); // UART communication on SoftwareSerial
  pinMode(SHARED_TRIGGER_PIN, OUTPUT);
  for (int i = 0; i < numSensors; i++) {
    pinMode(echoPins[i], INPUT);
  }
  digitalWrite(SHARED_TRIGGER_PIN, LOW); // Ensure trigger is low initially
}

void loop() {
  measureDistances();
  if (softSerial.available()) {
    String receivedData = softSerial.readStringUntil('\n');
    // Serial.print("Received from Nano: ");
    // Serial.println(receivedData);
  }
  // for (int i = 0; i < numSensors; i++) {
  //   Serial.print("Sensor ");
  //   Serial.print(i + 1);
  //   Serial.print(": ");
  //   Serial.print(distances[i]);
  //   Serial.println(" cm");
  // }
  sendDistances();
  Serial.println();
  // Serial.print(avg_distance);
  delay(100); // Wait for a while before next measurement
}
