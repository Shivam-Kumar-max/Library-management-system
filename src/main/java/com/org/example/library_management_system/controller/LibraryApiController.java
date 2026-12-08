package com.org.example.library_management_system.controller;

import com.org.example.library_management_system.entity.Address;
import com.org.example.library_management_system.entity.Book;
import com.org.example.library_management_system.entity.BorrowRecord;
import com.org.example.library_management_system.entity.Category;
import com.org.example.library_management_system.entity.Member;
import com.org.example.library_management_system.repository.BookRepository;
import com.org.example.library_management_system.repository.CategoryRepository;
import com.org.example.library_management_system.repository.MemberRepository;
import com.org.example.library_management_system.repository.BorrowRepository;
import com.org.example.library_management_system.service.BookService;
import com.org.example.library_management_system.service.BorrowService;
import com.org.example.library_management_system.service.CategoryService;
import com.org.example.library_management_system.service.MemberService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api")
public class LibraryApiController {
    private final BookService books;
    private final MemberService members;
    private final CategoryService categories;
    private final BorrowService borrowing;
    private final BookRepository bookRepository;
    private final MemberRepository memberRepository;
    private final CategoryRepository categoryRepository;
    private final BorrowRepository borrowRepository;

    public LibraryApiController(BookService books, MemberService members, CategoryService categories, BorrowService borrowing,
                                BookRepository bookRepository, MemberRepository memberRepository, CategoryRepository categoryRepository, BorrowRepository borrowRepository) {
        this.books = books;
        this.members = members;
        this.categories = categories;
        this.borrowing = borrowing;
        this.bookRepository = bookRepository;
        this.memberRepository = memberRepository;
        this.categoryRepository = categoryRepository;
        this.borrowRepository = borrowRepository;
    }

    @GetMapping("/dashboard")
    public Dashboard dashboard() {
        return new Dashboard(books.findAll().size(), members.findAll().size(), categories.getAllCategory().size(), borrowing.getAllRecord().size());
    }

    @GetMapping("/books")
    public List<BookView> books(@RequestParam(required = false) String q) { return books.search(q).stream().map(BookView::from).toList(); }

    @PostMapping("/books")
    @ResponseStatus(HttpStatus.CREATED)
    public BookView createBook(@Valid @RequestBody BookInput input) { return saveBook(new Book(), input); }

    @PutMapping("/books/{id}")
    public BookView updateBook(@PathVariable Long id, @Valid @RequestBody BookInput input) { return saveBook(books.findById(id), input); }

    @DeleteMapping("/books/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteBook(@PathVariable Long id) {
        if (borrowRepository.existsByBook_Id(id)) throw new ResponseStatusException(HttpStatus.CONFLICT, "This book has loan history and cannot be deleted");
        books.delete(id);
    }

    @GetMapping("/members")
    public List<MemberView> members() { return members.findAll().stream().map(MemberView::from).toList(); }

    @PostMapping("/members")
    @ResponseStatus(HttpStatus.CREATED)
    public MemberView createMember(@Valid @RequestBody MemberInput input) { return saveMember(new Member(), input); }

    @PutMapping("/members/{id}")
    public MemberView updateMember(@PathVariable Long id, @Valid @RequestBody MemberInput input) { return saveMember(members.findById(id), input); }

    @DeleteMapping("/members/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteMember(@PathVariable Long id) {
        if (borrowRepository.existsByMember_Id(id)) throw new ResponseStatusException(HttpStatus.CONFLICT, "This member has loan history and cannot be deleted");
        members.delete(id);
    }

    @GetMapping("/categories")
    public List<CategoryView> categories() { return categories.getAllCategory().stream().map(CategoryView::from).toList(); }

    @PostMapping("/categories")
    @ResponseStatus(HttpStatus.CREATED)
    public CategoryView createCategory(@Valid @RequestBody CategoryInput input) {
        Category category = new Category(input.name().trim());
        return CategoryView.from(categories.save(category));
    }

    @DeleteMapping("/categories/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteCategory(@PathVariable Long id) {
        if (bookRepository.existsByCategories_Id(id)) throw new ResponseStatusException(HttpStatus.CONFLICT, "Remove this category from its books before deleting it");
        categories.delete(id);
    }

    @GetMapping("/loans")
    public List<LoanView> loans() { return borrowing.getAllRecord().stream().map(LoanView::from).toList(); }

    @PostMapping("/loans")
    @ResponseStatus(HttpStatus.CREATED)
    public LoanView issue(@Valid @RequestBody LoanInput input) { return LoanView.from(borrowing.issueBook(input.bookId(), input.memberId())); }

    @PostMapping("/loans/{id}/return")
    public LoanView returnBook(@PathVariable Long id) { return LoanView.from(borrowing.returnBook(id)); }

    private BookView saveBook(Book book, BookInput input) {
        book.setTitle(input.title().trim());
        book.setAuthor(input.author().trim());
        book.setTotalCopies(input.totalCopies());
        book.setCategories(input.categories().stream().map(String::trim).filter(name -> !name.isBlank()).distinct()
                .map(name -> categoryRepository.findByNameIgnoreCase(name).orElseGet(() -> categoryRepository.save(new Category(name)))).toList());
        return BookView.from(books.save(book));
    }

    private MemberView saveMember(Member member, MemberInput input) {
        member.setName(input.name().trim());
        member.setEmail(input.email().trim().toLowerCase());
        member.setGender(input.gender());
        member.setAddress(new Address(input.city(), input.state(), input.pinCode()));
        return MemberView.from(members.save(member));
    }

    public record Dashboard(int books, int members, int categories, int loans) { }
    public record BookInput(@NotBlank @Size(max = 180) String title, @NotBlank @Size(max = 140) String author,
                            @Min(0) @NotNull Integer totalCopies, List<String> categories) {
        public BookInput { categories = categories == null ? List.of() : categories; }
    }
    public record BookView(Long id, String title, String author, int totalCopies, int availableCopies, List<String> categories) {
        static BookView from(Book book) { return new BookView(book.getId(), book.getTitle(), book.getAuthor(), book.getTotalCopies(), book.getAvailableCopies(), book.getCategories().stream().map(Category::getName).toList()); }
    }
    public record MemberInput(@NotBlank @Size(max = 100) String name, @Email @NotBlank @Size(max = 190) String email,
                              @Size(max = 40) String gender, @Size(max = 100) String city, @Size(max = 100) String state, @Min(0) int pinCode) { }
    public record MemberView(Long id, String name, String email, String gender, String city, String state, int pinCode) {
        static MemberView from(Member member) {
            Address address = member.getAddress();
            return new MemberView(member.getId(), member.getName(), member.getEmail(), member.getGender(), address == null ? "" : address.getCity(), address == null ? "" : address.getState(), address == null ? 0 : address.getPinCode());
        }
    }
    public record CategoryInput(@NotBlank @Size(max = 100) String name) { }
    public record CategoryView(Long id, String name) { static CategoryView from(Category category) { return new CategoryView(category.getId(), category.getName()); } }
    public record LoanInput(@NotNull Long bookId, @NotNull Long memberId) { }
    public record LoanView(Long id, Long bookId, String book, Long memberId, String member, String issueDate, String returnDate, String status) {
        static LoanView from(BorrowRecord loan) { return new LoanView(loan.getId(), loan.getBook().getId(), loan.getBook().getTitle(), loan.getMember().getId(), loan.getMember().getName(), String.valueOf(loan.getIssueDate()), loan.getReturnDate() == null ? "" : loan.getReturnDate().toString(), loan.getStatus().name()); }
    }
}
