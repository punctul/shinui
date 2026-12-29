---
"@punctul/core": minor
"@punctul/primitives": minor
"shinui": minor
---

Data fixes in forms and tables.

- `NumberField` shows the runtime locale's decimal separator, so focus + blur no longer turns `1.5`
  into `15`. With `name`, it now submits the raw number through a hidden input, not formatted text.
- `Form` runs the pressed button's `formAction`, keeps its `name`/`value`, runs actions inside a
  transition (`useActionState`'s `isPending` works) and passes `FormData` as `onSubmit`'s second
  argument. Use it instead of `event.currentTarget`, which is cleared after a `schema` runs.
- `useForm` passes the schema's output (coercions, defaults, stripped keys) to the valid handler.
- `required` on `Select`, `Combobox`, `DatePicker` and `DateTimePicker` with a `name` now blocks
  `Form` / `useForm` submission while empty.
- Controls inside `<fieldset disabled>` are no longer read or validated.
- `useControllableState` composes same-tick functional updates in controlled mode too.
- `DataTable` without row ids keeps selection and expansion on the same row after sorting or
  filtering; its search ignores diacritics.
