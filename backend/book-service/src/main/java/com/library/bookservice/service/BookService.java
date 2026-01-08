package com.library.bookservice.service;

import com.library.bookservice.dto.BookRequest;
import com.library.bookservice.dto.BookResponse;
import com.library.bookservice.exception.BookAlreadyExistsException;
import com.library.bookservice.exception.BookNotFoundException;
import com.library.bookservice.exception.NoAvailableCopiesException;
import com.library.bookservice.model.Book;
import com.library.bookservice.repository.BookRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class BookService {

    private final BookRepository bookRepository;
    private final KafkaTemplate<String, Object> kafkaTemplate;
    private static final String BOOK_EVENTS_TOPIC = "book-events";

    public List<BookResponse> getAllBooks() {
        return bookRepository.findAll().stream()
                .map(BookResponse::fromEntity)
                .collect(Collectors.toList());
    }

    public BookResponse getBookById(Long id) {
        Book book = bookRepository.findById(id)
                .orElseThrow(() -> new BookNotFoundException("Book not found with id: " + id));
        return BookResponse.fromEntity(book);
    }

    public BookResponse getBookByIsbn(String isbn) {
        Book book = bookRepository.findByIsbn(isbn)
                .orElseThrow(() -> new BookNotFoundException("Book not found with ISBN: " + isbn));
        return BookResponse.fromEntity(book);
    }

    @Transactional
    public BookResponse createBook(BookRequest bookRequest) {
        if (bookRepository.existsByIsbn(bookRequest.getIsbn())) {
            throw new BookAlreadyExistsException("Book with ISBN " + bookRequest.getIsbn() + " already exists");
        }

        Book book = new Book();
        book.setIsbn(bookRequest.getIsbn());
        book.setTitle(bookRequest.getTitle());
        book.setDescription(bookRequest.getDescription());
        book.setPublicationDate(bookRequest.getPublicationDate());
        book.setPublisher(bookRequest.getPublisher());
        book.setLanguage(bookRequest.getLanguage());
        book.setPageCount(bookRequest.getPageCount());
        book.setCoverImageUrl(bookRequest.getCoverImageUrl());
        book.setTotalCopies(bookRequest.getTotalCopies() != null ? bookRequest.getTotalCopies() : 1);
        book.setAvailableCopies(book.getTotalCopies());
        book.setAuthors(bookRequest.getAuthors());
        book.setCategories(bookRequest.getCategories());

        Book savedBook = bookRepository.save(book);
        log.info("Book created: {}", savedBook.getIsbn());
        
        // Publish book created event
        kafkaTemplate.send(BOOK_EVENTS_TOPIC, "BOOK_CREATED", BookResponse.fromEntity(savedBook));
        
        return BookResponse.fromEntity(savedBook);
    }

    @Transactional
    public BookResponse updateBook(Long id, BookRequest bookRequest) {
        Book book = bookRepository.findById(id)
                .orElseThrow(() -> new BookNotFoundException("Book not found with id: " + id));

        // Check if ISBN is being changed and if the new ISBN already exists
        if (!book.getIsbn().equals(bookRequest.getIsbn()) && 
            bookRepository.existsByIsbn(bookRequest.getIsbn())) {
            throw new BookAlreadyExistsException("Book with ISBN " + bookRequest.getIsbn() + " already exists");
        }

        // Update the book
        book.setIsbn(bookRequest.getIsbn());
        book.setTitle(bookRequest.getTitle());
        book.setDescription(bookRequest.getDescription());
        book.setPublicationDate(bookRequest.getPublicationDate());
        book.setPublisher(bookRequest.getPublisher());
        book.setLanguage(bookRequest.getLanguage());
        book.setPageCount(bookRequest.getPageCount());
        book.setCoverImageUrl(bookRequest.getCoverImageUrl());
        
        // Update total copies and adjust available copies if needed
        if (bookRequest.getTotalCopies() != null) {
            int oldTotalCopies = book.getTotalCopies();
            int newTotalCopies = bookRequest.getTotalCopies();
            book.setTotalCopies(newTotalCopies);
            
            // Adjust available copies if total copies changed
            int availableCopies = book.getAvailableCopies() + (newTotalCopies - oldTotalCopies);
            book.setAvailableCopies(Math.max(availableCopies, 0));
        }
        
        book.setAuthors(bookRequest.getAuthors());
        book.setCategories(bookRequest.getCategories());

        Book updatedBook = bookRepository.save(book);
        log.info("Book updated: {}", updatedBook.getIsbn());
        
        // Publish book updated event
        kafkaTemplate.send(BOOK_EVENTS_TOPIC, "BOOK_UPDATED", BookResponse.fromEntity(updatedBook));
        
        return BookResponse.fromEntity(updatedBook);
    }

    @Transactional
    public void deleteBook(Long id) {
        Book book = bookRepository.findById(id)
                .orElseThrow(() -> new BookNotFoundException("Book not found with id: " + id));
        
        // Publish book deleted event before deletion
        kafkaTemplate.send(BOOK_EVENTS_TOPIC, "BOOK_DELETED", BookResponse.fromEntity(book));
        
        bookRepository.delete(book);
        log.info("Book deleted with id: {}", id);
    }

    @Transactional
    public void incrementAvailableCopies(String isbn) {
        Book book = bookRepository.findByIsbn(isbn)
                .orElseThrow(() -> new BookNotFoundException("Book not found with ISBN: " + isbn));
        
        if (book.getAvailableCopies() < book.getTotalCopies()) {
            book.incrementAvailableCopies();
            bookRepository.save(book);
            log.info("Available copies incremented for book: {}", isbn);
        }
    }

    @Transactional
    public void decrementAvailableCopies(String isbn) {
        Book book = bookRepository.findByIsbn(isbn)
                .orElseThrow(() -> new BookNotFoundException("Book not found with ISBN: " + isbn));
        
        if (book.getAvailableCopies() > 0) {
            book.decrementAvailableCopies();
            bookRepository.save(book);
            log.info("Available copies decremented for book: {}", isbn);
        } else {
            throw new NoAvailableCopiesException("No available copies for book with ISBN: " + isbn);
        }
    }

    public List<BookResponse> searchBooks(String query) {
        return bookRepository.search(query).stream()
                .map(BookResponse::fromEntity)
                .collect(Collectors.toList());
    }

    public List<BookResponse> getBooksByAuthor(String author) {
        return bookRepository.findByAuthor(author).stream()
                .map(BookResponse::fromEntity)
                .collect(Collectors.toList());
    }

    public List<BookResponse> getBooksByCategory(String category) {
        try {
            BookCategory bookCategory = BookCategory.valueOf(category.toUpperCase());
            return bookRepository.findByCategory(bookCategory).stream()
                    .map(BookResponse::fromEntity)
                    .collect(Collectors.toList());
        } catch (IllegalArgumentException e) {
            log.warn("Invalid book category: {}", category);
            return List.of(); // Or throw a custom exception, or return all books
        }
    }

    public List<BookResponse> getAvailableBooks() {
        return bookRepository.findAvailableBooks().stream()
                .map(BookResponse::fromEntity)
                .collect(Collectors.toList());
    }

    public List<BookResponse> getBorrowedBooks() {
        return bookRepository.findBorrowedBooks().stream()
                .map(BookResponse::fromEntity)
                .collect(Collectors.toList());
    }
}
