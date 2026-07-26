namespace my.corporate.library;

using { managed, cuid } from '@sap/cds/common';

entity Users : managed {
    key email   : String(100); 
    role        : String(20);  // Admin, Employee
    reportsTo   : String(100); // For hierarchical tracking if an employee reports to a specific Admin
}

// Core Module: Authors
entity Authors : managed, cuid {
    name  : String(100);
    bio   : String(500);
    books : Association to many BookAuthors on books.author = $self;
}

// Core Module: Books
entity Books : managed, cuid {
    title       : String(255);
    status      : String(20) enum { Available; Borrowed; } default 'Available';
    dueDate     : Date;
    assignedTo  : String(100); // Tracks which Employee currently has the book
    managedBy   : String(100); // Tracks the Admin managing this asset sector
    authors     : Composition of many BookAuthors on authors.book = $self;
}

// Junction table for Many-to-Many relationship (An author can write many books, a book can have multiple authors)
entity BookAuthors : cuid {
    book   : Association to Books;
    author : Association to Authors;
}