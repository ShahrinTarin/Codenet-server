require('dotenv').config()
const express = require('express');
const cors = require('cors');
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');


const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());


const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.4wteejr.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    // await client.connect();

    const postsCollection = client.db('codeNet').collection('posts')
    const usersCollection = client.db('codeNet').collection('users')




    app.get('/posts', async (req, res) => {
      const cursor = postsCollection.find()
      const result = await cursor.toArray()
      res.send(result)
    })

    app.get('/users/:email', async (req, res) => {
      try {
        const userEmail = req.params.email.toLowerCase();
        const user = await usersCollection.findOne({ email: userEmail });
        if (!user) {
          return res.status(404).send({ message: 'User not found' });
        }
        res.send(user);
      } catch (err) {
        console.error('Error fetching user:', err);
        res.status(500).send({ message: 'Internal server error' });
      }
    });



    app.get('/posts-all', async (req, res) => {
      try {
        const userEmail = req.query.email;
        const filter = userEmail ? { userEmail: userEmail.toLowerCase() } : {};

        const cursor = postsCollection.find(filter);
        const result = await cursor.toArray();
        res.status(200).send(result);
      } catch (error) {
        console.error('Error fetching posts:', error);
        res.status(500).send({ message: 'Failed to fetch posts' });
      }
    });



    app.post('/posts', async (req, res) => {
      const newPosts = req.body
      const result = await postsCollection.insertOne(newPosts)
      res.send(result)
    })


    app.patch('/posts/:id', async (req, res) => {
      const { id } = req.params;
      const { likes, dislikes } = req.body;

      try {
        const result = await postsCollection.updateOne(
          { _id: new ObjectId(id) },
          { $set: { likes, dislikes } }
        );
        res.send(result);
      } catch (err) {
        res.status(500).send({ error: 'Update failed', details: err });
      }
    });



    app.delete('/posts/:id', async (req, res) => {
      const id = req.params.id;
      const userEmail = req.query.email;

      try {
        const result = await postsCollection.deleteOne({
          _id: new ObjectId(id),
          userEmail: userEmail,
        });

        if (result.deletedCount === 1) {
          res.send({ success: true, message: 'Post deleted' });
        } else {
          res.status(403).send({ success: false, message: 'Unauthorized or post not found' });
        }
      } catch (err) {
        res.status(500).send({ success: false, message: 'Error', error: err.message });
      }
    });


    app.get('/users', async (req, res) => {
      const cursor = usersCollection.find()
      const result = await cursor.toArray()
      res.send(result)
    })


    // POST /register
    app.post("/register", async (req, res) => {
      const { name, email, photoURL, bio } = req.body;

      try {
        const userEmail = email.toLowerCase();

        // Check if user already exists
        const existingUser = await usersCollection.findOne({ email: userEmail });

        if (existingUser) {
          // Update only last_loggedin if user already exists
          await usersCollection.updateOne(
            { email: userEmail },
            { $set: { last_loggedin: new Date().toISOString() } }
          );
          return res.status(200).send({ message: "User already exists", user: existingUser });
        }

        // Prepare new user object
        const newUser = {
          name,
          email: userEmail,
          photoURL,
          bio: bio || "",
          createdAt: new Date().toISOString(),
          last_loggedin: new Date().toISOString(),
        };

        // Save new user
        const result = await usersCollection.insertOne(newUser);

        res.status(201).send({ message: "User registered", user: newUser });
      } catch (error) {
        console.error("Registration Error:", error);
        res.status(500).send({ message: "Registration error", error: error.message });
      }
    });


    app.post('/social-login', async (req, res) => {
      try {
        const { name, email, photoURL } = req.body;

        if (!email) {
          return res.status(400).send({ message: 'Email is required' });
        }

        const userEmail = email.toLowerCase();
        const existingUser = await usersCollection.findOne({ email: userEmail });

        // New user
        const newUser = {
          name,
          email: userEmail,
          photoURL,
          bio: "",
          createdAt: new Date().toISOString(),
          last_loggedin: new Date().toISOString(),
        };

        if (existingUser) {
          // Update last login time if user exists
          await usersCollection.updateOne(
            { email: userEmail },
            { $set: { last_loggedin: new Date().toISOString() } }
          );
          return res.status(200).send({ message: 'User already exists', user: existingUser });
        }

        const insertResult = await usersCollection.insertOne(newUser);

        if (insertResult.insertedId) {
          return res.status(201).send({ message: 'User created successfully', user: newUser });
        } else {
          throw new Error('Failed to create user');
        }
      } catch (error) {
        console.error('Error in /social-login:', error);
        res.status(500).send({ message: 'Internal server error', error: error.message });
      }
    });


    app.patch('/users/:email', async (req, res) => {
      try {
        const userEmail = req.params.email.toLowerCase();
        const { bio } = req.body;

        if (typeof bio !== 'string') {
          return res.status(400).send({ message: 'Bio must be a string' });
        }

        const result = await usersCollection.updateOne(
          { email: userEmail },
          { $set: { bio } }
        );

        if (result.matchedCount === 0) {
          return res.status(404).send({ message: 'User not found' });
        }

        res.send({ message: 'Bio updated successfully' });
      } catch (err) {
        console.error('Error updating bio:', err);
        res.status(500).send({ message: 'Internal server error' });
      }
    });





    // Send a ping to confirm a successful connection
    // await client.db("admin").command({ ping: 1 });
    // console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);



app.get('/', (req, res) => {
  res.send('Code Net is getting bigger')
})


app.listen(port, () => {
  console.log(`server is running on ${port}`);
})