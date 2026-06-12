# Restaurant OMS MySQL Database

This folder contains the MySQL schema for the Restaurant Order and Supplier
Management System.

## Database Contents

`schema.sql` creates the `restaurant_oms` database and the required tables:

- `roles`
- `users`
- `restaurants`
- `customers`
- `distributors`
- `products`
- `orders`
- `order_items`
- `order_status_history`
- `system_settings`

The schema includes primary keys, foreign keys, status fields, timestamps,
check constraints, and seed records that match the prototype data used in the
React application.

## Import Command

Run the script from a terminal where MySQL is installed:

```bash
mysql -u root -p < database/schema.sql
```

After import, verify the tables:

```sql
USE restaurant_oms;
SHOW TABLES;
SELECT order_number, status, total_amount FROM orders;
```

## Notes

The current React prototype still uses local state and `public/products.txt` for
frontend demonstration. This schema provides the relational database structure
required for the working information system and for the future backend API
integration described in the thesis.
