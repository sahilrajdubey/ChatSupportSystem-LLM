package com.example.fde_demo.controller;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.example.fde_demo.service.ChatService;
import org.springframework.http.MediaType;
import reactor.core.publisher.Flux;

import org.springframework.web.bind.annotation.RequestBody;

@CrossOrigin (origins = "http://localhost:5173")
@RestController 
@RequestMapping ("/api")
public class ChatController {

    private ChatService summarizeService;
    public ChatController(ChatService summarizeService) {
        this.summarizeService = summarizeService;
    }

    @PostMapping(
        value = "/chat",
        produces = MediaType.TEXT_EVENT_STREAM_VALUE
    )
    public  Flux<String> chat(@RequestBody String message) {
        return summarizeService.chat(message);
    }
}