using { my.corporate.library as db } from '../db/schema';

service mylibrary @(path:'/myodata') {

    entity Users as projection on db.Users;
    entity Authors as projection on db.Authors;
    entity Books as projection on db.Books;
    entity BookAuthors as projection on db.BookAuthors;


    action Borrow (bookID: UUID, EmployeeID: String, title: String) returns String;
    
    action ReturnBook (bookID: UUID, EmployeeID: String) returns String;
}