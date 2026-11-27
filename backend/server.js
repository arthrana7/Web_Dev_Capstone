import 'dotenv/config';import app from './app.js';import connectDB from './config/db.js';const port=process.env.PORT||5188;
try{await connectDB();app.listen(port,()=>console.log(`DocBook API listening on ${port}`));}catch(error){console.error('Unable to start DocBook API:',error.message);process.exit(1);}
