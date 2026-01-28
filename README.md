# Expense Tracker

Prosta aplikacja CRUD do śledzenia wydatków.

## Technologie
- **Backend:** Spring Boot 3.2, Spring Security, JWT, JPA, PostgreSQL
- **Frontend:** React 18, Vite
- **Docker:** docker-compose

## Uruchomienie

```bash
docker-compose up --build
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:8080/api

## API Endpoints

### Publiczne
- `POST /api/auth/register` - rejestracja
- `POST /api/auth/login` - logowanie

### Wymagające autoryzacji (Bearer token)
- `GET /api/expenses` - lista wydatków
- `POST /api/expenses` - dodaj wydatek
- `PUT /api/expenses/{id}` - edytuj wydatek
- `DELETE /api/expenses/{id}` - usuń wydatek

## Walidacja

**Backend:**
- `@NotBlank`, `@Email`, `@Size`, `@DecimalMin`, `@NotNull`
- Komunikaty błędów po polsku

**Frontend:**
- Walidacja formularzy przed wysłaniem
- Wyświetlanie błędów z backendu
