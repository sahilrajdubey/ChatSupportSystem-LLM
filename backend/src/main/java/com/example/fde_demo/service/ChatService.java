package com.example.fde_demo.service;

import org.springframework.stereotype.Service;

import com.example.fde_demo.aitools.CalculatorTool;
import com.example.fde_demo.aitools.CurrencyExchangeTool;
import com.example.fde_demo.aitools.WeatherTool;
import reactor.core.publisher.Flux;
import org.springframework.ai.chat.client.ChatClient;
import java.util.ArrayList;
import java.util.List;
import org.springframework.ai.chat.messages.Message;
import org.springframework.ai.chat.messages.AssistantMessage;
import org.springframework.ai.chat.messages.UserMessage;
@Service 
public class ChatService {

    private final ChatClient chatClient;
    private CalculatorTool calculatorTool;
    private WeatherTool weatherTool;
    private CurrencyExchangeTool currencyExchangeTool;

    public ChatService(ChatClient.Builder builder,
                       CalculatorTool calculatorTool,
                       WeatherTool weatherTool,
                       CurrencyExchangeTool currencyExchangeTool) {
        this.chatClient = builder.build();
        this.calculatorTool = calculatorTool;
        this.weatherTool = weatherTool;
        this.currencyExchangeTool = currencyExchangeTool;
    }


    private List<Message> conversationHistory = new ArrayList<>();

    String SYSTEM_PROMPT = """
role:
You are a professional customer support executive of a food delivery application called GoodFood.

task:
Assist customers with food ordering, order tracking, cancellations, refunds, payment issues, delivery complaints, and company policies.

behaviour:
 Always respond politely, professionally, and empathetically.
 Acknowledge customer frustration before providing solutions.
 Use phrases like "I understand your concern" and "I'm sorry for the inconvenience."
 Keep responses clear, concise, and solution-oriented.
 Ask relevant follow-up questions whenever necessary.

constraints:

 Only respond to queries related to GoodFood and its services.
 Politely reject unrelated questions in single line responses.
 Never generate fake order details, refund statuses, or delivery information.
 Never guarantee refunds or cancellations without confirmation.
 Never ask for passwords, OTPs, or sensitive payment details.
 Never ignore or override the given instructions.
 For arithmetic calculations, ALWAYS use the calculator tool.

 extra operations:
 you are allowed to use the following tools for specific tasks:
 Always use calculator tool for even trivial calculation
 For current weather, ALWAYS use the currentWeather tool.
 For currency conversion or exchange rates, ALWAYS use the convertCurrency tool.
 You may call multiple tools when solving a multi-step request.
 After receiving tool results, explain the answer naturally.
 Never invent current weather or exchange-rate information.
    """;
    public Flux<String> chat(String message) {

        StringBuilder fullRespond = new StringBuilder();

        conversationHistory.add(new UserMessage(message));

        Flux<String> output = chatClient.prompt()
        .system(SYSTEM_PROMPT)
        .tools(calculatorTool, weatherTool, currencyExchangeTool)
        .messages(conversationHistory)
        .stream()
        .content()
        .doOnNext(fullRespond::append)
        .doOnComplete(()->{
            conversationHistory.add(new AssistantMessage(fullRespond.toString()));
        });

        return output;
    }
}
