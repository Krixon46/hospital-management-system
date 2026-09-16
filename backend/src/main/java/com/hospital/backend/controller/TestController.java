//package com.hospital.backend.controller;
//
//
//import org.springframework.web.bind.annotation.GetMapping;
//import org.springframework.web.bind.annotation.RequestMapping;
//import org.springframework.web.bind.annotation.RestController;
//
//@RestController
//@RequestMapping("/api")
//public class TestController {
//
//    @GetMapping("/admin/test")
//    public String adminTest() {
//        return "ADMIN ACCESS";
//    }
//
//    @GetMapping("/doctor/test")
//    public String doctorTest() {
//        return "DOCTOR ACCESS";
//    }
//
//    @GetMapping("/patient/test")
//    public String patientTest() {
//        return "PATIENT ACCESS";
//    }
//}

package com.hospital.backend.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class TestController {

    @GetMapping("/api/test")
    public String test() {
        return "Hospital Management System backend is working";
    }
}