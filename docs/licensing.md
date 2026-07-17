# Licensing

Each tenant has one license row with:

- plan;
- enabled modules;
- status;
- validity date;
- maximum active users.

## Active User Rule

Only users with status `ACTIVE` consume license capacity.

The backend prevents:

- creating an active user above the tenant limit;
- reactivating a suspended or inactive user above the tenant limit.

When the limit is reached, the API returns `LICENSE_LIMIT_REACHED` and writes an audit event.

Suspended, inactive or deleted users do not consume license capacity.
