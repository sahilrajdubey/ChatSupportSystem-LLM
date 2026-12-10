package com.example.fde_demo.controller;

import com.example.fde_demo.service.WebsiteBuilderService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class WebsiteBuilderControllerTest {

    private WebsiteBuilderService websiteBuilderService;
    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        websiteBuilderService = mock(WebsiteBuilderService.class);
        mockMvc = MockMvcBuilders
                .standaloneSetup(new WebsiteBuilderController(websiteBuilderService))
                .build();
    }

    @Test
    void acceptsPlainTextCommandAndReturnsGeneratedResponseAsText() throws Exception {
        String command = "Create a portfolio website";
        String response = "Created portfolio/index.html and portfolio/style.css";
        when(websiteBuilderService.generate(command)).thenReturn(response);

        mockMvc.perform(post("/website")
                        .contentType(MediaType.TEXT_PLAIN)
                        .header("Origin", "http://localhost:5173")
                        .content(command))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:5173"))
                .andExpect(content().contentTypeCompatibleWith(MediaType.TEXT_PLAIN))
                .andExpect(content().string(response));
    }
}
