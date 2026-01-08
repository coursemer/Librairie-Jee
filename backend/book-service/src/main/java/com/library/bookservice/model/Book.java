package com.library.bookservice.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "books")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Book {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false)
    private String isbn;
    
    @Column(nullable = false)
    private String title;
    
    @Column(columnDefinition = "TEXT")
    private String description;
    
    @Column(name = "publication_date")
    private LocalDate publicationDate;
    
    @Column(name = "publisher")
    private String publisher;
    
    @Column(name = "language")
    private String language;
    
    @Column(name = "page_count")
    private Integer pageCount;
    
    @Column(name = "cover_image_url")
    private String coverImageUrl;
    
    @Column(name = "total_copies", nullable = false)
    private Integer totalCopies = 0;
    
    @Column(name = "available_copies", nullable = false)
    private Integer availableCopies = 0;
    
    @ElementCollection
    @CollectionTable(name = "book_authors", joinColumns = @JoinColumn(name = "book_id"))
    @Column(name = "author")
    private Set<String> authors = new HashSet<>();
    
    @ElementCollection(targetClass = BookCategory.class)
    @CollectionTable(name = "book_categories", joinColumns = @JoinColumn(name = "book_id"))
    @Enumerated(EnumType.STRING)
    @Column(name = "category")
    private Set<BookCategory> categories = new HashSet<>();
    
    @Column(name = "created_at", updatable = false)
    private LocalDate createdAt = LocalDate.now();
    
    @Column(name = "updated_at")
    private LocalDate updatedAt = LocalDate.now();
    
    // Helper methods
    public void incrementAvailableCopies() {
        this.availableCopies++;
        this.updatedAt = LocalDate.now();
    }
    
    public void decrementAvailableCopies() {
        if (this.availableCopies > 0) {
            this.availableCopies--;
            this.updatedAt = LocalDate.now();
        }
    }
    
    public void updateFrom(Book source) {
        this.title = source.title != null ? source.title : this.title;
        this.description = source.description != null ? source.description : this.description;
        this.publicationDate = source.publicationDate != null ? source.publicationDate : this.publicationDate;
        this.publisher = source.publisher != null ? source.publisher : this.publisher;
        this.language = source.language != null ? source.language : this.language;
        this.pageCount = source.pageCount != null ? source.pageCount : this.pageCount;
        this.coverImageUrl = source.coverImageUrl != null ? source.coverImageUrl : this.coverImageUrl;
        this.authors = source.authors != null && !source.authors.isEmpty() ? source.authors : this.authors;
        this.categories = source.categories != null && !source.categories.isEmpty() ? source.categories : this.categories;
        this.updatedAt = LocalDate.now();
    }
}
