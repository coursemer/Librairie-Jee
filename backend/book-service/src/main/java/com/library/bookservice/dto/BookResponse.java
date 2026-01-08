package com.library.bookservice.dto;

import com.library.bookservice.model.Book;
import com.library.bookservice.model.BookCategory;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.Set;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BookResponse {
    private Long id;
    private String isbn;
    private String title;
    private String description;
    private LocalDate publicationDate;
    private String publisher;
    private String language;
    private Integer pageCount;
    private String coverImageUrl;
    private Integer totalCopies;
    private Integer availableCopies;
    private Set<String> authors;
    private Set<BookCategory> categories;
    private LocalDate createdAt;
    private LocalDate updatedAt;

    public static BookResponse fromEntity(Book book) {
        if (book == null) {
            return null;
        }

        return BookResponse.builder()
                .id(book.getId())
                .isbn(book.getIsbn())
                .title(book.getTitle())
                .description(book.getDescription())
                .publicationDate(book.getPublicationDate())
                .publisher(book.getPublisher())
                .language(book.getLanguage())
                .pageCount(book.getPageCount())
                .coverImageUrl(book.getCoverImageUrl())
                .totalCopies(book.getTotalCopies())
                .availableCopies(book.getAvailableCopies())
                .authors(book.getAuthors())
                .categories(book.getCategories())
                .createdAt(book.getCreatedAt())
                .updatedAt(book.getUpdatedAt())
                .build();
    }
}
