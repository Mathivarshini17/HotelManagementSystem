package com.examly.springapp;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
//@EnableScheduling
public class HotelRoomBookingSystemApplication {

	public static void main(String[] args) {
		SpringApplication.run(HotelRoomBookingSystemApplication.class, args);
		connect();
	}
	public static void connect() {
		String url="jdbc:mysql://localhost:3306/hotel";
		String user="root";
		String password="root";
		
		try (Connection conn=DriverManager.getConnection(url, user, password)){
			if(conn!=null) {
				System.out.println("Connection is Successfull!");
			}		
		}
		catch(SQLException e) {
			System.out.println("Connection is Unsuccessfull!" + e.getMessage());
		}
	}
}
