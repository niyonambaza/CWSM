CREATE DATABASE IF NOT EXISTS CWSMS;
USE CWSMS;

CREATE TABLE IF NOT EXISTS Users (
    UserID INT AUTO_INCREMENT PRIMARY KEY,
    Username VARCHAR(50) NOT NULL UNIQUE,
    Password VARCHAR(255) NOT NULL,
    CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS Package (
    PackageNumber INT AUTO_INCREMENT PRIMARY KEY,
    PackageName VARCHAR(100) NOT NULL,
    PackageDescription TEXT,
    PackagePrice DECIMAL(10,2) NOT NULL
);

CREATE TABLE IF NOT EXISTS Car (
    PlateNumber VARCHAR(20) PRIMARY KEY,
    CarType VARCHAR(50) NOT NULL,
    CarSize VARCHAR(30) NOT NULL,
    DriverName VARCHAR(100) NOT NULL,
    PhoneNumber VARCHAR(20) NOT NULL
);

CREATE TABLE IF NOT EXISTS ServicePackage (
    RecordNumber INT AUTO_INCREMENT PRIMARY KEY,
    ServiceDate DATE NOT NULL,
    PlateNumber VARCHAR(20) NOT NULL,
    PackageNumber INT NOT NULL,
    FOREIGN KEY (PlateNumber) REFERENCES Car(PlateNumber) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (PackageNumber) REFERENCES Package(PackageNumber) ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS Payment (
    PaymentNumber INT AUTO_INCREMENT PRIMARY KEY,
    AmountPaid DECIMAL(10,2) NOT NULL,
    PaymentDate DATE NOT NULL,
    RecordNumber INT NOT NULL,
    FOREIGN KEY (RecordNumber) REFERENCES ServicePackage(RecordNumber) ON DELETE CASCADE ON UPDATE CASCADE
);

INSERT INTO Users (Username, Password) VALUES
('admin', '$2a$10$bHhWFoVFCFKlEKbhHKS73e4SFHjK6.2Fy434zBl0CmQU8GHFU9Bgm');

INSERT INTO Package (PackageName, PackageDescription, PackagePrice) VALUES
('Basic wash', 'Exterior hand wash', 5000.00),
('Classic wash', 'Interior hand wash', 10000.00),
('Premium wash', 'Exterior and Interior hand wash', 20000.00);

INSERT INTO Car (PlateNumber, CarType, CarSize, DriverName, PhoneNumber) VALUES
('RAB 123 A', 'Sedan', 'Medium', 'Jean Pierre Habimana', '0788123456'),
('RAC 456 B', 'SUV', 'Large', 'Marie Claire Uwimana', '0722456789'),
('RAF 789 C', 'Hatchback', 'Small', 'Patrick Nkurunziza', '0733789012'),
('RAE 321 D', 'Pickup', 'Large', 'Alice Mukamana', '0788321654'),
('RAG 654 E', 'Minibus', 'Extra Large', 'Emmanuel Bizimana', '0722654987');

INSERT INTO ServicePackage (ServiceDate, PlateNumber, PackageNumber) VALUES
('2025-01-15', 'RAB 123 A', 1),
('2025-01-15', 'RAC 456 B', 3),
('2025-01-16', 'RAF 789 C', 2),
('2025-01-17', 'RAE 321 D', 3),
('2025-01-18', 'RAG 654 E', 1),
('2025-01-18', 'RAB 123 A', 2);

INSERT INTO Payment (AmountPaid, PaymentDate, RecordNumber) VALUES
(5000.00, '2025-01-15', 1),
(20000.00, '2025-01-15', 2),
(10000.00, '2025-01-16', 3),
(20000.00, '2025-01-17', 4),
(5000.00, '2025-01-18', 5),
(10000.00, '2025-01-18', 6);
