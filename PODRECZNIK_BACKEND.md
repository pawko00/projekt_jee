# 🚀 Podręcznik: Jak działa backend w Java Spring Boot
## (dla tych, którzy nie mają pojęcia o co chodzi)

---

## 📖 Spis treści
1. [Co to w ogóle jest? Duży obraz](#1-co-to-w-ogóle-jest-duży-obraz)
2. [Struktura folderów - po co tyle katalogów?](#2-struktura-folderów---po-co-tyle-katalogów)
3. [Punkt startowy - jak to się odpala](#3-punkt-startowy---jak-to-się-odpala)
4. [Entity - czyli "co przechowujemy w bazie danych"](#4-entity---czyli-co-przechowujemy-w-bazie-danych)
5. [Repository - czyli "jak gadamy z bazą danych"](#5-repository---czyli-jak-gadamy-z-bazą-danych)
6. [DTO - czyli "paczki z danymi do wysyłki"](#6-dto---czyli-paczki-z-danymi-do-wysyłki)
7. [Controller - czyli "recepcjonista przyjmujący zamówienia"](#7-controller---czyli-recepcjonista-przyjmujący-zamówienia)
8. [Security/Config - czyli "ochroniarz i ustawienia"](#8-securityconfig---czyli-ochroniarz-i-ustawienia)
9. [Cały flow - jak to wszystko działa razem](#9-cały-flow---jak-to-wszystko-działa-razem)
10. [Adnotacje - te @dziwne_znaczki](#10-adnotacje---te-dziwne_znaczki)
11. [Lombok - magia która pisze kod za nas](#11-lombok---magia-która-pisze-kod-za-nas)

---

## 1. Co to w ogóle jest? Duży obraz

### 🎯 Twój backend to KELNER w restauracji!

Wyobraź sobie restaurację:
- **Frontend** (React/Vue/etc.) = klient siedzący przy stoliku
- **Backend** (to co tutaj mamy) = kelner + kuchnia + magazyn
- **Baza danych** = lodówka z produktami

```
   [KLIENT/FRONTEND]
         |
         | "Poproszę pizzę!"
         ↓
   [KELNER/BACKEND]  ←── przyjmuje zamówienie (Controller)
         |
         | sprawdza czy ma składniki
         ↓
   [LODÓWKA/BAZA]    ←── przechowuje produkty (Entity + Repository)
```

### Co robi Twój backend?

Ten konkretny projekt to **Expense Tracker** - aplikacja do śledzenia wydatków.

Backend obsługuje:
1. **Rejestrację użytkowników** - zapisz nowego usera do bazy
2. **Logowanie** - sprawdź hasło i daj token (przepustkę)
3. **CRUD wydatków** - Create, Read, Update, Delete wydatków

---

## 2. Struktura folderów - po co tyle katalogów?

```
src/main/java/com/expensetracker/
├── ExpenseTrackerApplication.java   ← GŁÓWNY WŁĄCZNIK (odpala wszystko)
├── config/                          ← USTAWIENIA
│   └── SecurityConfig.java          ← kto ma dostęp do czego
├── controller/                      ← RECEPCJONIŚCI
│   ├── AuthController.java          ← obsługuje logowanie/rejestrację
│   └── ExpenseController.java       ← obsługuje wydatki
├── dto/                             ← FORMULARZE/PACZKI DANYCH
│   ├── LoginRequest.java            ← formularz logowania
│   ├── RegisterRequest.java         ← formularz rejestracji
│   ├── AuthResponse.java            ← odpowiedź po zalogowaniu
│   ├── ExpenseRequest.java          ← formularz dodawania wydatku
│   └── ExpenseResponse.java         ← dane wydatku do wyświetlenia
├── entity/                          ← CO LEŻY W BAZIE
│   ├── User.java                    ← tabela użytkowników
│   └── Expense.java                 ← tabela wydatków
├── repository/                      ← MAGAZYNIERZY
│   ├── UserRepository.java          ← operacje na userach
│   └── ExpenseRepository.java       ← operacje na wydatkach
├── security/                        ← OCHRONA
│   ├── JwtService.java              ← tworzy i sprawdza przepustki
│   └── JwtFilter.java               ← sprawdza przepustki przy wejściu
└── exception/                       ← OBSŁUGA BŁĘDÓW
    └── GlobalExceptionHandler.java  ← co robić gdy coś pójdzie nie tak
```

### Dlaczego taki podział?

To się nazywa **architektura warstwowa**. Każda warstwa ma JEDNĄ odpowiedzialność:

```
┌─────────────────────────────────────────────────────┐
│  CONTROLLER - przyjmuje żądania HTTP od frontendu   │
└─────────────────────────────────────────────────────┘
                         ↓ ↑
┌─────────────────────────────────────────────────────┐
│  DTO - pakuje/rozpakowuje dane                      │
└─────────────────────────────────────────────────────┘
                         ↓ ↑
┌─────────────────────────────────────────────────────┐
│  REPOSITORY - gada z bazą danych                    │
└─────────────────────────────────────────────────────┘
                         ↓ ↑
┌─────────────────────────────────────────────────────┐
│  ENTITY - definiuje strukturę danych w bazie        │
└─────────────────────────────────────────────────────┘
```

---

## 3. Punkt startowy - jak to się odpala

### ExpenseTrackerApplication.java

```java
@SpringBootApplication
public class ExpenseTrackerApplication {
    public static void main(String[] args) {
        SpringApplication.run(ExpenseTrackerApplication.class, args);
    }
}
```

**Co to robi?**
1. `@SpringBootApplication` - "Hej Spring, to jest główna klasa, skanuj wszystko dookoła i uruchom"
2. `main()` - standardowy punkt startowy Javy
3. `SpringApplication.run()` - "ODPAL WSZYSTKO!"

**Magia:**
Spring automatycznie znajduje WSZYSTKIE klasy oznaczone `@Component`, `@Controller`, `@Service`, `@Repository` itd. i tworzy z nich obiekty (tzw. **beany**).

---

## 4. Entity - czyli "co przechowujemy w bazie danych"

Entity to klasa która odpowiada **tabeli w bazie danych**. Każdy obiekt entity = jeden wiersz w tabeli.

### User.java - tabela użytkowników

```java
@Entity                              // "To jest tabela!"
@Table(name = "users")               // "Nazwij ją 'users'"
@Data                                // Lombok: generuj gettery, settery, toString, etc.
public class User implements UserDetails {
    
    @Id                              // "To jest klucz główny"
    @GeneratedValue(strategy = GenerationType.IDENTITY)  // "Baza sama nadaje ID"
    private Long id;
    
    @NotBlank(message = "Email jest wymagany")    // Walidacja: nie może być puste
    @Email(message = "Nieprawidłowy format email") // Walidacja: musi być emailem
    @Column(unique = true)                         // W bazie: unikalna wartość
    private String email;
    
    @NotBlank(message = "Hasło jest wymagane")
    @Size(min = 6, message = "Hasło musi mieć min. 6 znaków")
    private String password;
    
    @NotBlank(message = "Imię jest wymagane")
    private String firstName;
    
    @NotBlank(message = "Nazwisko jest wymagane")
    private String lastName;
    
    // ... metody z UserDetails (do systemu bezpieczeństwa)
}
```

**Wizualizacja - jak to wygląda w bazie:**

```
TABELA: users
┌────┬───────────────────┬──────────────┬───────────┬───────────┐
│ id │ email             │ password     │ firstName │ lastName  │
├────┼───────────────────┼──────────────┼───────────┼───────────┤
│ 1  │ jan@test.pl       │ $2a$10$...   │ Jan       │ Kowalski  │
│ 2  │ anna@test.pl      │ $2a$10$...   │ Anna      │ Nowak     │
└────┴───────────────────┴──────────────┴───────────┴───────────┘
```

### Expense.java - tabela wydatków

```java
@Entity
@Table(name = "expenses")
@Data
public class Expense {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @NotNull(message = "Kwota jest wymagana")
    @DecimalMin(value = "0.01", message = "Kwota musi być większa od 0")
    private BigDecimal amount;
    
    @Size(max = 255, message = "Opis max 255 znaków")
    private String description;
    
    @NotNull(message = "Data jest wymagana")
    private LocalDate date;
    
    @ManyToOne(fetch = FetchType.LAZY)    // "Wiele wydatków -> jeden user"
    @JoinColumn(name = "user_id")          // "Kolumna łącząca = user_id"
    private User user;
}
```

**Relacja @ManyToOne - co to znaczy?**

```
USER (Jan)                 EXPENSES
┌────────┐                ┌──────────────────────────┐
│ id: 1  │◄───────────────│ id: 1, user_id: 1        │
│ Jan    │◄───────────────│ id: 2, user_id: 1        │
└────────┘◄───────────────│ id: 3, user_id: 1        │
                          └──────────────────────────┘

Jeden user może mieć WIELE wydatków.
Każdy wydatek należy do JEDNEGO usera.
```

---

## 5. Repository - czyli "jak gadamy z bazą danych"

Repository to **interfejs** (nie klasa!) który definiuje operacje na bazie.

### UserRepository.java

```java
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
}
```

**WTF? Gdzie jest implementacja?!**

NIGDZIE! I to jest właśnie magia Spring Data JPA:

1. `extends JpaRepository<User, Long>` - dostajesz ZA DARMO:
   - `save(user)` - zapisz usera
   - `findById(id)` - znajdź po ID
   - `findAll()` - pobierz wszystkich
   - `delete(user)` - usuń
   - `count()` - policz wszystkich
   - i więcej...

2. `findByEmail(String email)` - Spring **AUTOMATYCZNIE** tworzy zapytanie SQL na podstawie nazwy metody!
   - `findByEmail` → `SELECT * FROM users WHERE email = ?`
   - `existsByEmail` → `SELECT EXISTS(SELECT 1 FROM users WHERE email = ?)`

### ExpenseRepository.java

```java
public interface ExpenseRepository extends JpaRepository<Expense, Long> {
    List<Expense> findByUserOrderByDateDesc(User user);
    Optional<Expense> findByIdAndUser(Long id, User user);
}
```

**Magia nazewnictwa:**
- `findByUserOrderByDateDesc(User user)` 
  → `SELECT * FROM expenses WHERE user_id = ? ORDER BY date DESC`
  
- `findByIdAndUser(Long id, User user)` 
  → `SELECT * FROM expenses WHERE id = ? AND user_id = ?`

**Słowa kluczowe w nazwach metod:**
- `findBy` - szukaj gdzie
- `And` - i
- `Or` - lub
- `OrderBy` - sortuj po
- `Desc` - malejąco
- `Asc` - rosnąco
- `Between` - pomiędzy
- `LessThan`, `GreaterThan` - mniejsze/większe niż

---

## 6. DTO - czyli "paczki z danymi do wysyłki"

**DTO = Data Transfer Object** = obiekt do przesyłania danych

### Po co DTO skoro mamy Entity?

**Problem:** Entity ma WSZYSTKO z bazy - hasło, ID, relacje...
Nie chcesz wysyłać hasła użytkownika do frontendu!

**Rozwiązanie:** DTO - wybierasz tylko te pola które chcesz wysłać/otrzymać.

### Analogia: Formularz w urzędzie

```
ENTITY (User) = cały Twój dowód osobisty + akta + historia kredytowa

DTO (LoginRequest) = karteczka z emailem i hasłem którą wypełniasz przy logowaniu
DTO (AuthResponse) = karteczka którą dostajesz: "Oto Twój token, jesteś zalogowany"
```

### LoginRequest.java - "co frontend wysyła przy logowaniu"

```java
@Data
public class LoginRequest {
    @NotBlank(message = "Email jest wymagany")
    @Email(message = "Nieprawidłowy email")
    private String email;
    
    @NotBlank(message = "Hasło jest wymagane")
    private String password;
}
```

Frontend wysyła JSON:
```json
{
  "email": "jan@test.pl",
  "password": "tajnehaslo123"
}
```

Spring automatycznie mapuje to na obiekt `LoginRequest`.

### AuthResponse.java - "co backend odsyła po zalogowaniu"

```java
@Data
@AllArgsConstructor
public class AuthResponse {
    private String token;      // JWT token (przepustka)
    private String email;      // Email usera
    private String firstName;  // Imię (do wyświetlenia "Cześć Jan!")
}
```

Backend odsyła JSON:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "email": "jan@test.pl",
  "firstName": "Jan"
}
```

### Przepływ danych Request → Response

```
FRONTEND                          BACKEND
   |                                 |
   |  POST /api/auth/login           |
   |  {"email":"x","password":"y"}   |
   |  ─────────────────────────────► |
   |         (LoginRequest DTO)      |
   |                                 |
   |                                 | sprawdza hasło
   |                                 | generuje token
   |                                 |
   |  {"token":"...","email":"x"...} |
   | ◄───────────────────────────────|
   |         (AuthResponse DTO)      |
```

---

## 7. Controller - czyli "recepcjonista przyjmujący zamówienia"

Controller to klasa która **przyjmuje żądania HTTP** i **zwraca odpowiedzi**.

### AuthController.java - logowanie i rejestracja

```java
@RestController                  // "To jest kontroler REST API"
@RequestMapping("/api/auth")     // "Wszystkie ścieżki zaczynają się od /api/auth"
@RequiredArgsConstructor         // Lombok: wstrzyknij zależności przez konstruktor
public class AuthController {
    
    // Zależności (wstrzykiwane automatycznie przez Spring)
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    
    @PostMapping("/register")    // POST /api/auth/register
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest request) {
        // @Valid = sprawdź walidację (te @NotBlank itd.)
        // @RequestBody = "weź JSON z body requestu i zamień na obiekt"
        
        // 1. Sprawdź czy email jest zajęty
        if (userRepository.existsByEmail(request.getEmail())) {
            return ResponseEntity.badRequest().body("Email już zajęty");
        }
        
        // 2. Stwórz nowego usera
        User user = new User();
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword())); // ZASZYFRUJ HASŁO!
        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        
        // 3. Zapisz do bazy
        userRepository.save(user);
        
        // 4. Wygeneruj token
        String token = jwtService.generateToken(user);
        
        // 5. Zwróć odpowiedź
        return ResponseEntity.ok(new AuthResponse(token, user.getEmail(), user.getFirstName()));
    }
    
    @PostMapping("/login")       // POST /api/auth/login
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        // 1. Znajdź usera po emailu
        User user = userRepository.findByEmail(request.getEmail()).orElse(null);
        
        // 2. Sprawdź czy user istnieje i czy hasło się zgadza
        if (user == null || !passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            return ResponseEntity.badRequest().body("Nieprawidłowy email lub hasło");
        }
        
        // 3. Wygeneruj token i zwróć
        String token = jwtService.generateToken(user);
        return ResponseEntity.ok(new AuthResponse(token, user.getEmail(), user.getFirstName()));
    }
}
```

### ExpenseController.java - CRUD wydatków

```java
@RestController
@RequestMapping("/api/expenses")
@RequiredArgsConstructor
public class ExpenseController {
    
    private final ExpenseRepository expenseRepository;
    
    // GET /api/expenses - pobierz wszystkie wydatki usera
    @GetMapping
    public List<ExpenseResponse> getAll(@AuthenticationPrincipal User user) {
        // @AuthenticationPrincipal = "daj mi zalogowanego usera"
        return expenseRepository.findByUserOrderByDateDesc(user)
                .stream()
                .map(this::toResponse)  // zamień każdy Expense na ExpenseResponse
                .toList();
    }
    
    // POST /api/expenses - dodaj nowy wydatek
    @PostMapping
    public ExpenseResponse create(@Valid @RequestBody ExpenseRequest request, 
                                  @AuthenticationPrincipal User user) {
        Expense expense = new Expense();
        expense.setAmount(request.getAmount());
        expense.setDescription(request.getDescription());
        expense.setDate(request.getDate());
        expense.setUser(user);  // przypisz do zalogowanego usera
        
        return toResponse(expenseRepository.save(expense));
    }
    
    // PUT /api/expenses/{id} - edytuj wydatek
    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id,  // {id} ze ścieżki URL
                                    @Valid @RequestBody ExpenseRequest request,
                                    @AuthenticationPrincipal User user) {
        // Znajdź wydatek który należy do tego usera
        Expense expense = expenseRepository.findByIdAndUser(id, user).orElse(null);
        if (expense == null) {
            return ResponseEntity.notFound().build();  // 404
        }
        
        expense.setAmount(request.getAmount());
        expense.setDescription(request.getDescription());
        expense.setDate(request.getDate());
        
        return ResponseEntity.ok(toResponse(expenseRepository.save(expense)));
    }
    
    // DELETE /api/expenses/{id} - usuń wydatek
    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id, @AuthenticationPrincipal User user) {
        Expense expense = expenseRepository.findByIdAndUser(id, user).orElse(null);
        if (expense == null) {
            return ResponseEntity.notFound().build();  // 404
        }
        
        expenseRepository.delete(expense);
        return ResponseEntity.ok().build();  // 200 OK
    }
    
    // Metoda pomocnicza: Entity → DTO
    private ExpenseResponse toResponse(Expense e) {
        ExpenseResponse r = new ExpenseResponse();
        r.setId(e.getId());
        r.setAmount(e.getAmount());
        r.setDescription(e.getDescription());
        r.setDate(e.getDate());
        return r;
    }
}
```

### Mapowanie HTTP

| Metoda HTTP | Ścieżka | Co robi |
|-------------|---------|---------|
| POST | /api/auth/register | Rejestracja |
| POST | /api/auth/login | Logowanie |
| GET | /api/expenses | Pobierz wydatki |
| POST | /api/expenses | Dodaj wydatek |
| PUT | /api/expenses/5 | Edytuj wydatek o ID=5 |
| DELETE | /api/expenses/5 | Usuń wydatek o ID=5 |

---

## 8. Security/Config - czyli "ochroniarz i ustawienia"

### JWT - co to jest?

**JWT = JSON Web Token** = elektroniczna przepustka

Po zalogowaniu dostajesz token (długi string):
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJqYW5AdGVzdC5wbCIsImlhdCI6MTcwNjQ1MDAwMH0.xxx
```

Ten token zawiera:
- kto się zalogował (email)
- kiedy token wygasa
- podpis (żeby nikt nie mógł go podrobić)

Przy każdym kolejnym żądaniu frontend wysyła:
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### JwtService.java - fabryka przepustek

```java
@Service
public class JwtService {
    
    @Value("${jwt.secret}")      // wartość z application.yml
    private String secret;        // sekretny klucz do podpisywania
    
    @Value("${jwt.expiration}")
    private long expiration;      // czas ważności w milisekundach
    
    // Tworzenie tokena
    public String generateToken(UserDetails userDetails) {
        return Jwts.builder()
                .subject(userDetails.getUsername())           // kto
                .issuedAt(new Date())                         // kiedy wydany
                .expiration(new Date(System.currentTimeMillis() + expiration))  // kiedy wygasa
                .signWith(getKey())                           // podpisz sekretnym kluczem
                .compact();
    }
    
    // Wyciąganie emaila z tokena
    public String extractUsername(String token) {
        return Jwts.parser()
                .verifyWith(getKey())
                .build()
                .parseSignedClaims(token)
                .getPayload()
                .getSubject();
    }
    
    // Sprawdzanie czy token jest ważny
    public boolean isTokenValid(String token, UserDetails userDetails) {
        String username = extractUsername(token);
        return username.equals(userDetails.getUsername()) && !isTokenExpired(token);
    }
}
```

### JwtFilter.java - bramkarz sprawdzający przepustki

```java
@Component
@RequiredArgsConstructor
public class JwtFilter extends OncePerRequestFilter {
    // OncePerRequestFilter = wykonaj RAZ dla każdego żądania
    
    private final JwtService jwtService;
    private final UserRepository userRepository;
    
    @Override
    protected void doFilterInternal(HttpServletRequest request, ...) {
        // 1. Sprawdź czy jest nagłówek Authorization
        String authHeader = request.getHeader("Authorization");
        
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            // Brak tokena - przepuść dalej (może to endpoint publiczny)
            filterChain.doFilter(request, response);
            return;
        }
        
        // 2. Wyciągnij token (usuń "Bearer ")
        String token = authHeader.substring(7);
        
        try {
            // 3. Wyciągnij email z tokena
            String email = jwtService.extractUsername(token);
            
            // 4. Znajdź usera w bazie
            UserDetails user = userRepository.findByEmail(email).orElse(null);
            
            // 5. Jeśli token ważny - "zaloguj" usera w kontekście bezpieczeństwa
            if (user != null && jwtService.isTokenValid(token, user)) {
                UsernamePasswordAuthenticationToken authToken = 
                    new UsernamePasswordAuthenticationToken(user, null, user.getAuthorities());
                SecurityContextHolder.getContext().setAuthentication(authToken);
            }
        } catch (Exception ignored) {}
        
        // 6. Przepuść dalej
        filterChain.doFilter(request, response);
    }
}
```

### SecurityConfig.java - konfiguracja bezpieczeństwa

```java
@Configuration          // "To jest klasa konfiguracyjna"
@EnableWebSecurity      // "Włącz Web Security"
@RequiredArgsConstructor
public class SecurityConfig {
    
    private final JwtFilter jwtFilter;
    
    @Bean   // "Stwórz obiekt i dodaj do kontenera Springa"
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        return http
            .csrf(csrf -> csrf.disable())           // wyłącz CSRF (używamy JWT)
            .cors(cors -> cors.configurationSource(corsConfig()))  // konfiguracja CORS
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            // ↑ nie używaj sesji (stateless = JWT)
            
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/auth/**").permitAll()  // auth endpoints = publiczne
                .anyRequest().authenticated()                  // reszta = wymaga logowania
            )
            
            .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class)
            // ↑ przed standardowym filtrem - dodaj nasz JwtFilter
            
            .build();
    }
    
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();  // szyfrowanie haseł
    }
}
```

### Wizualizacja przepływu żądania

```
                        REQUEST: GET /api/expenses
                        Header: Authorization: Bearer xxx
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────┐
│                        JwtFilter                                │
│  1. Sprawdź czy jest token                                      │
│  2. Zweryfikuj token                                            │
│  3. Znajdź usera                                                │
│  4. "Zaloguj" usera w SecurityContext                           │
└─────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────┐
│                     SecurityFilterChain                         │
│  Sprawdź: /api/expenses wymaga authenticated()                  │
│  User jest w SecurityContext? TAK → przepuść                    │
└─────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────┐
│                     ExpenseController                           │
│  @GetMapping → getAll(@AuthenticationPrincipal User user)       │
│  User dostępny dzięki SecurityContext!                          │
└─────────────────────────────────────────────────────────────────┘
```

---

## 9. Cały flow - jak to wszystko działa razem

### Scenariusz: Użytkownik rejestruje się i dodaje wydatek

```
1. REJESTRACJA
══════════════

Frontend wysyła:
POST /api/auth/register
{
  "email": "jan@test.pl",
  "password": "tajne123",
  "firstName": "Jan",
  "lastName": "Kowalski"
}

        │
        ▼
┌─────────────────┐
│  AuthController │  → register()
└─────────────────┘
        │
        ▼
┌─────────────────┐
│  UserRepository │  → existsByEmail() → false (ok, email wolny)
│                 │  → save(user)
└─────────────────┘
        │
        ▼
┌─────────────────┐
│   JwtService    │  → generateToken()
└─────────────────┘
        │
        ▼
Frontend otrzymuje:
{
  "token": "eyJ...",
  "email": "jan@test.pl",
  "firstName": "Jan"
}

════════════════════════════════════════════════════════════════════

2. DODANIE WYDATKU (user zalogowany)
════════════════════════════════════

Frontend wysyła:
POST /api/expenses
Header: Authorization: Bearer eyJ...
{
  "amount": 50.00,
  "description": "Obiad",
  "date": "2026-01-28"
}

        │
        ▼
┌─────────────────┐
│    JwtFilter    │  → wyciągnij email z tokena
│                 │  → znajdź usera
│                 │  → ustaw w SecurityContext
└─────────────────┘
        │
        ▼
┌─────────────────┐
│ SecurityConfig  │  → /api/expenses wymaga authenticated() ✓
└─────────────────┘
        │
        ▼
┌───────────────────┐
│ ExpenseController │  → create()
│                   │  → @AuthenticationPrincipal User user
│                   │     (user z SecurityContext!)
└───────────────────┘
        │
        ▼
┌───────────────────┐
│ ExpenseRepository │  → save(expense)
└───────────────────┘
        │
        ▼
Frontend otrzymuje:
{
  "id": 1,
  "amount": 50.00,
  "description": "Obiad",
  "date": "2026-01-28"
}
```

---

## 10. Adnotacje - te @dziwne_znaczki

Adnotacje to **metadane** - informacje dla frameworka co ma robić z daną klasą/metodą/polem.

### Najważniejsze adnotacje

#### Spring Core
| Adnotacja | Znaczenie |
|-----------|-----------|
| `@SpringBootApplication` | Główna klasa aplikacji |
| `@Component` | "To jest komponent Springa" |
| `@Service` | Jak @Component, ale dla logiki biznesowej |
| `@Repository` | Jak @Component, ale dla dostępu do danych |
| `@Configuration` | Klasa z konfiguracją |
| `@Bean` | "Stwórz obiekt i zarządzaj nim" |

#### Spring Web
| Adnotacja | Znaczenie |
|-----------|-----------|
| `@RestController` | Kontroler REST API |
| `@RequestMapping("/api")` | Bazowa ścieżka URL |
| `@GetMapping` | Obsłuż HTTP GET |
| `@PostMapping` | Obsłuż HTTP POST |
| `@PutMapping` | Obsłuż HTTP PUT |
| `@DeleteMapping` | Obsłuż HTTP DELETE |
| `@RequestBody` | "Weź dane z body żądania" |
| `@PathVariable` | "Weź wartość ze ścieżki URL" |
| `@RequestParam` | "Weź wartość z query param" |

#### JPA (baza danych)
| Adnotacja | Znaczenie |
|-----------|-----------|
| `@Entity` | "To jest tabela w bazie" |
| `@Table(name = "xxx")` | Nazwa tabeli |
| `@Id` | Klucz główny |
| `@GeneratedValue` | Auto-generowanie ID |
| `@Column` | Konfiguracja kolumny |
| `@ManyToOne` | Relacja wiele-do-jednego |
| `@OneToMany` | Relacja jeden-do-wielu |
| `@JoinColumn` | Kolumna łącząca tabele |

#### Walidacja
| Adnotacja | Znaczenie |
|-----------|-----------|
| `@Valid` | "Sprawdź walidację tego obiektu" |
| `@NotBlank` | Nie może być puste/null |
| `@NotNull` | Nie może być null |
| `@Email` | Musi być emailem |
| `@Size(min, max)` | Długość stringa |
| `@Min`, `@Max` | Min/max wartość liczbowa |
| `@DecimalMin` | Min wartość decimal |

#### Lombok (skróty)
| Adnotacja | Znaczenie |
|-----------|-----------|
| `@Data` | Generuj gettery, settery, equals, hashCode, toString |
| `@Getter` | Generuj tylko gettery |
| `@Setter` | Generuj tylko settery |
| `@NoArgsConstructor` | Konstruktor bezargumentowy |
| `@AllArgsConstructor` | Konstruktor ze wszystkimi polami |
| `@RequiredArgsConstructor` | Konstruktor z polami final |
| `@Builder` | Wzorzec Builder |

---

## 11. Lombok - magia która pisze kod za nas

### Problem bez Lomboka

```java
public class User {
    private Long id;
    private String email;
    private String password;
    
    // Getter dla id
    public Long getId() { return id; }
    // Setter dla id
    public void setId(Long id) { this.id = id; }
    
    // Getter dla email
    public String getEmail() { return email; }
    // Setter dla email
    public void setEmail(String email) { this.email = email; }
    
    // Getter dla password
    public String getPassword() { return password; }
    // Setter dla password
    public void setPassword(String password) { this.password = password; }
    
    // equals()
    @Override
    public boolean equals(Object o) {
        // 15 linii kodu...
    }
    
    // hashCode()
    @Override
    public int hashCode() {
        // kilka linii...
    }
    
    // toString()
    @Override
    public String toString() {
        return "User{id=" + id + ", email=" + email + "...}";
    }
}
```

**50+ linii nudnego kodu!**

### Rozwiązanie z Lombokiem

```java
@Data
public class User {
    private Long id;
    private String email;
    private String password;
}
```

**3 linie! Lombok generuje resztę automatycznie.**

### @RequiredArgsConstructor - magiczne wstrzykiwanie zależności

```java
@RestController
@RequiredArgsConstructor  // ← TA ADNOTACJA
public class AuthController {
    
    private final UserRepository userRepository;    // ← FINAL
    private final PasswordEncoder passwordEncoder;  // ← FINAL
    private final JwtService jwtService;            // ← FINAL
}
```

Lombok generuje:
```java
public AuthController(UserRepository userRepository, 
                      PasswordEncoder passwordEncoder, 
                      JwtService jwtService) {
    this.userRepository = userRepository;
    this.passwordEncoder = passwordEncoder;
    this.jwtService = jwtService;
}
```

A Spring automatycznie wywołuje ten konstruktor i wstrzykuje odpowiednie obiekty!

---

## 🎓 Podsumowanie - słowniczek pojęć

| Pojęcie | Co to znaczy | Przykład w projekcie |
|---------|--------------|---------------------|
| **Entity** | Klasa = tabela w bazie | `User.java`, `Expense.java` |
| **Repository** | Interfejs do operacji na bazie | `UserRepository`, `ExpenseRepository` |
| **DTO** | Obiekt do przesyłania danych | `LoginRequest`, `AuthResponse` |
| **Controller** | Przyjmuje HTTP, zwraca odpowiedź | `AuthController`, `ExpenseController` |
| **Service** | Logika biznesowa | `JwtService` |
| **Filter** | Przechwytuje żądania przed kontrolerem | `JwtFilter` |
| **Bean** | Obiekt zarządzany przez Spring | Wszystko z @Component, @Service, itd. |
| **DI (Dependency Injection)** | Spring sam tworzy i wstrzykuje obiekty | `@RequiredArgsConstructor` |
| **JWT** | Token uwierzytelniający | Token po logowaniu |

---

## 🔥 Tipsy na koniec

1. **Uruchamianie:** `mvn spring-boot:run` lub przez IDE
2. **Testowanie API:** Postman, curl, albo frontend
3. **Logi:** `show-sql: true` w application.yml pokazuje zapytania SQL
4. **Debugowanie:** ustaw breakpointy w kontrolerach

**Powodzenia! 🚀**
