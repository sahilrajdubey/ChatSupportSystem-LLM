package com.example.fde_demo.controller;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.CrossOrigin;
import com.example.fde_demo.service.WebsiteBuilderService;

@RestController
@CrossOrigin(origins = "http://localhost:5173")
@RequestMapping("/website")
public class WebsiteBuilderController {

    private final WebsiteBuilderService websiteService;

    public WebsiteBuilderController(WebsiteBuilderService websiteService) {
        this.websiteService = websiteService;
    }

    @PostMapping
    public String generateWebsite(@RequestBody String message) {
        return websiteService.generate(message);
    }
}
