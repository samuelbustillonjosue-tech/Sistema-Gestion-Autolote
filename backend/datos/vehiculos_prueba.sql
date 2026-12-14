-- Datos de prueba para el modulo de vehiculos
-- Ejecutar en DBeaver sobre la base de datos autolotedb (despues de importar autolotedb.sql)
-- Las imagenes son fotos reales de Wikimedia Commons (licencia libre)

USE autolotedb;

INSERT INTO vehiculos (Marca, Modelo, Anio, Precio, Disponibilidad, imagen_URL) VALUES
('Toyota', 'Corolla', 2024, 520000.00, 'Disponible',
 'https://commons.wikimedia.org/wiki/Special:FilePath/2024_Toyota_Corolla_LE.jpg?width=800'),
('Honda', 'Civic Si', 2017, 410000.00, 'Vendido',
 'https://commons.wikimedia.org/wiki/Special:FilePath/2017_Honda_Civic_Si_Sedan_in_Lunar_Silver.png?width=800'),
('Nissan', 'Frontier Pro-4X', 2022, 890000.00, 'Reservado',
 'https://commons.wikimedia.org/wiki/Special:FilePath/Nissan_Frontier_(D41)_Pro-4X_Automesse_Ludwigsburg_2022_1X7A5885.jpg?width=800'),
('Toyota', 'Hilux', 2016, 650000.00, 'Disponible',
 'https://commons.wikimedia.org/wiki/Special:FilePath/2016_Toyota_HiLux_Invincible_D-4D_4WD_2.4_Front.jpg?width=800'),
('Toyota', 'Tundra 1794 Edition', 2022, 1450000.00, 'Disponible',
 'https://commons.wikimedia.org/wiki/Special:FilePath/2022_Toyota_Tundra_1794_Edition_TRD_Crew_Cab_4X4_in_Celestial_Silver,_front_left.jpg?width=800');
