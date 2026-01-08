import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Book {
  id: number;
  isbn: string;
  title: string;
  description: string;
  publicationDate: string;
  publisher: string;
  language: string;
  pageCount: number;
  coverImageUrl?: string;
  totalCopies: number;
  availableCopies: number;
  authors: string[];
  categories: string[];
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  address?: string;
  membershipDate: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BookRequest {
  isbn: string;
  title: string;
  description: string;
  publicationDate: string;
  publisher: string;
  language: string;
  pageCount: number;
  coverImageUrl?: string;
  totalCopies: number;
  authors: string[];
  categories: string[];
}

export interface UserRequest {
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  address?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private readonly apiUrl = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  // Book endpoints
  getBooks(pageable?: { page: number; size: number }): Observable<Book[]> {
    let params = new HttpParams();
    if (pageable) {
      params = params.set('page', pageable.page.toString()).set('size', pageable.size.toString());
    }
    return this.http.get<Book[]>(`${this.apiUrl}/books`, { params });
  }

  getBook(id: number): Observable<Book> {
    return this.http.get<Book>(`${this.apiUrl}/books/${id}`);
  }

  getBookByIsbn(isbn: string): Observable<Book> {
    return this.http.get<Book>(`${this.apiUrl}/books/isbn/${isbn}`);
  }

  createBook(book: BookRequest): Observable<Book> {
    return this.http.post<Book>(`${this.apiUrl}/books`, book);
  }

  updateBook(id: number, book: BookRequest): Observable<Book> {
    return this.http.put<Book>(`${this.apiUrl}/books/${id}`, book);
  }

  deleteBook(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/books/${id}`);
  }

  searchBooks(query: string): Observable<Book[]> {
    return this.http.get<Book[]>(`${this.apiUrl}/books/search`, { params: { query } });
  }

  getBooksByAuthor(author: string): Observable<Book[]> {
    return this.http.get<Book[]>(`${this.apiUrl}/books/author/${author}`);
  }

  getBooksByCategory(category: string): Observable<Book[]> {
    return this.http.get<Book[]>(`${this.apiUrl}/books/category/${category}`);
  }

  getAvailableBooks(): Observable<Book[]> {
    return this.http.get<Book[]>(`${this.apiUrl}/books/available`);
  }

  incrementCopies(isbn: string): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/books/isbn/${isbn}/increment`, {});
  }

  decrementCopies(isbn: string): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/books/isbn/${isbn}/decrement`, {});
  }

  // User endpoints
  getUsers(pageable?: { page: number; size: number }): Observable<User[]> {
    let params = new HttpParams();
    if (pageable) {
      params = params.set('page', pageable.page.toString()).set('size', pageable.size.toString());
    }
    return this.http.get<User[]>(`${this.apiUrl}/users`, { params });
  }

  getUser(id: number): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/users/${id}`);
  }

  getUserByEmail(email: string): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/users/email/${email}`);
  }

  createUser(user: UserRequest): Observable<User> {
    return this.http.post<User>(`${this.apiUrl}/users`, user);
  }

  updateUser(id: number, user: UserRequest): Observable<User> {
    return this.http.put<User>(`${this.apiUrl}/users/${id}`, user);
  }

  deleteUser(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/users/${id}`);
  }
}
