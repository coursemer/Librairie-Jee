package com.library.reservationservice.feign;

import com.library.reservationservice.dto.BookResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "book-service", path = "/api/books")
public interface BookServiceClient {
    
    @GetMapping("/{id}")
    BookResponse getBookById(@PathVariable Long id);
    
    @GetMapping("/isbn/{isbn}")
    BookResponse getBookByIsbn(@PathVariable String isbn);
}

