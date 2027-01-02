package com.novahamo.certiflow.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class SpaController {

    @GetMapping({
            "/login",
            "/verify",
            "/verify/{code}",
            "/issue",
            "/certificates",
            "/certificates/{id}/edit",
            "/bulk",
            "/categories",
            "/settings"
    })
    public String index() {
        return "forward:/index.html";
    }
}
