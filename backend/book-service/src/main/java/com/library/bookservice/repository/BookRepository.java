package com.library.bookservice.repository;

import com.library.bookservice.model.Book;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BookRepository extends JpaRepository<Book, Long> {
    
    Optional<Book> findByIsbn(String isbn);
    
    boolean existsByIsbn(String isbn);
    
    @Query("SELECT b FROM Book b JOIN b.authors a WHERE LOWER(a) LIKE LOWER(concat('%', :author, '%'))")
    List<Book> findByAuthor(@Param("author") String author);
    
    @Query("SELECT b FROM Book b JOIN b.categories c WHERE c = :category")
    List<Book> findByCategory(@Param("category") BookCategory category);
    
    @Query("SELECT DISTINCT b FROM Book b " +
           "WHERE LOWER(b.title) LIKE LOWER(concat('%', :query, '%')) " +
           "OR LOWER(b.isbn) = LOWER(:query) " +
           "OR EXISTS (SELECT 1 FROM b.authors a WHERE LOWER(a) LIKE LOWER(concat('%', :query, '%')))")
    List<Book> search(@Param("query") String query);
    
    @Query("SELECT b FROM Book b WHERE b.availableCopies > 0")
    List<Book> findAvailableBooks();
    
    @Query("SELECT b FROM Book b WHERE b.availableCopies < b.totalCopies")
    List<Book> findBorrowedBooks();
}
