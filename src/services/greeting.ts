export type GreetingRequest = {
  name: string;
};

export function buildGreeting({ name }: GreetingRequest): string {
  const trimmed = name.trim();

  if (trimmed.length === 0) {
    return "Hello, stranger!";
  }

  const normalized = trimmed
    .split(/\s+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(" ");

  return `Hello, ${normalized}!`;
}
