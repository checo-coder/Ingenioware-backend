CREATE TYPE order_status AS ENUM ('Activo', 'Inactivo');

create table Usuarios(
ID_usuario serial PRIMARY KEY,
nombre_usuario varchar(255),
correo varchar(255),
password_hash varchar(255),
status order_status
);