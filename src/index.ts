import { Hono } from 'hono'

const app = new Hono()

// 1. In-Memory User Store
type User = {
  id: string;
  name: string;
  email: string;
  password: string;
};

const users: User[] = [];

app.get('/', (c) => {
  return c.text('Hello Hono!')
})

// 2. Get All Users
app.get('/users', (c) => {
  return c.json(users);
})

// 3. Get User by ID
app.get('/users/:id', (c) => {
  const id = c.req.param('id');
  const user = users.find(u => u.id === id);
  if (!user) {
    return c.json({ error: 'User not found' }, 404);
  }
  return c.json(user);
})

// 4. Signup (Create User)
app.post('/signup', async (c) => {
  try {
    const body = await c.req.json();
    const { name, email, password } = body;
    
    if (!name || !email || !password) {
      return c.json({ error: 'Missing required fields' }, 400);
    }
    
    // Prevent duplicate emails
    if (users.find(u => u.email === email)) {
      return c.json({ error: 'Email already exists' }, 400);
    }
    
    const newUser: User = {
      id: crypto.randomUUID(),
      name,
      email,
      password
    };
    
    users.push(newUser);
    
    // Return created user excluding password
    const { password: _, ...userWithoutPassword } = newUser;
    return c.json(userWithoutPassword, 201);
  } catch (error) {
    return c.json({ error: 'Invalid request body' }, 400);
  }
})

// 5. Signin (Login)
app.post('/signin', async (c) => {
  try {
    const body = await c.req.json();
    const { email, password } = body;
    
    if (!email || !password) {
      return c.json({ error: 'Missing required fields' }, 400);
    }
    
    const user = users.find(u => u.email === email);
    
    // Validate user exists and password matches
    if (!user || user.password !== password) {
      return c.json({ error: 'Invalid credentials' }, 401);
    }
    
    // Return success message and user data (excluding password)
    const { password: _, ...userWithoutPassword } = user;
    return c.json({ 
      message: 'Sign in successful',
      user: userWithoutPassword 
    }, 200);
  } catch (error) {
    return c.json({ error: 'Invalid request body' }, 400);
  }
})

export default app
