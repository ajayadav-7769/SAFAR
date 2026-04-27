import express from "express";
const app = express();

const port = 5000;

// middleware

app.use(express.json());// body parser

app.get('/', (req, res) => {
    return res.send("Hello Ajay!");
});

const testMid=(req,res,next)=>{
    const {name}=req.query;
    console.log("middleware is called!");
    if(name==="akash"){
        return res.status(401).json({
            message:"You are Unauthorized!"
        });
    }else{
        next();
    }

}


app.get('/pathparam/:id', (req, res) => {
    const { id } = req.params;
    console.log(req.params);
    console.log(id);
    return res.send("Hello path param!");
});

app.get('/pathparam2/:id/:id1', (req, res) => {
    const { id } = req.params;
    console.log(req.params);
    console.log(id);
    return res.send("Hello path param!");
});

app.get('/queryparam', testMid,(req, res) => {
    const query = req.query;
    const { name, age, } = query;
    console.log(query);
    console.log(name);
    console.log(age);

    // return res.send("Hello query param!");

    return res.json({
        statusCode: 200,
        status: "success",
        message: "Data Get Succeesfully!",
        data: query
    });
});


app.post('/post', (req, res) => {
    const bodyData = req.body;
    console.log(bodyData);
    return res.send("Hello " + bodyData.name);
});

app.listen(port, () => {
    console.log("My Server Is running!");
});