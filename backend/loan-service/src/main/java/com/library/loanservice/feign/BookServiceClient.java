package com.library.loanservice.feign;

import com.library.loanservice.dto.BookResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;

@FeignClient(name = "book-service", path = "/api/books")
public interface BookServiceClient {
    
    @GetMapping("/{id}")
    BookResponse getBookById(@PathVariable Long id);
    
    @GetMapping("/isbn/{isbn}")
    BookResponse getBookByIsbn(@PathVariable String isbn);
    
    @PutMapping("/isbn/{isbn}/decrement")
    void decrementAvailableCopies(@PathVariable String isbn);
    
    @PutMapping("/isbn/{isbn}/increment")
    void incrementAvailableCopies(@PathVariable String isbn);
}

