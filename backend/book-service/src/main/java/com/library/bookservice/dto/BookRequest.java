package com.library.bookservice.dto;
import com.library.bookservice.model.BookCategory;
import lombok.Data;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import java.time.LocalDate;
import java.util.Set;

@Data
public class BookRequest {
    
    @NotBlank(message = "ISBN is required")
    private String isbn;
    
    @NotBlank(message = "Title is required")
    private String title;
    
    private String description;
    
    private LocalDate publicationDate;
    
    private String publisher;
    
    private String language;
    
    @PositiveOrZero(message = "Page count must be zero or positive")
    private Integer pageCount;
    
    private String coverImageUrl;
    
    @NotNull(message = "Total copies is required")
    @PositiveOrZero(message = "Total copies must be zero or positive")
    private Integer totalCopies;
    
    private Set<String> authors;
    
    private Set<BookCategory> categories;
}
