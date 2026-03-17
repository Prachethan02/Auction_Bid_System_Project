package com.bidsmart;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cache.annotation.EnableCaching;

@SpringBootApplication
@EnableCaching
public class BidSmartApplication {
    public static void main(String[] args) {
        SpringApplication.run(BidSmartApplication.class, args);
    }
}
