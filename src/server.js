const http = require("http");
require("dotenv").config();
const fs = require("fs/promises");  
const path = require("path"); 
const readDB = require("./utils/readfile");
const writeDB = require("./utils/writefile");


const server = http.createServer(async(req, res) => {

    let pathname = req.url.toLocaleLowerCase();
    let method = req.method.toLocaleUpperCase();

    

if (pathname == "/users" && method == "GET"){
    
 res.setHeader("Content-Type", "application/json");
    let users = await fs.readFile(path.join(process.cwd(), "db", "users.json"), "utf-8");
    res.end(users);

}else if (pathname == "/users/create" && method == "POST"){
    let newUser = '';
    req.on("data", (chunk) => {
        newUser += chunk.toString()
      
    });

    req.on("end", async () => {
      
       
        let users = await readDB("users.json");
        newUser = JSON.parse(newUser);
        newUser.id = users.length ? users.at(-1).id + 1 : 1;
        users.push(newUser);
        await writeDB("users.json", users);
         res.writeHead(201, {"Content-Type": "application/json"});
      res.end(JSON.stringify({message: "user successfully created !", status: 201}));
        
   
    });
}else if(pathname.startsWith("/users/") && method == "DELETE"){

let id = pathname.split("/")[2];
let users = await readDB("users.json");
let checkuser = users.some((user) => user.id == id);

if(!checkuser){
    res.writeHead(404, {"Content-Type": "application/json"});
    res.end(JSON.stringify({message: "user not found !", status: 404}));
    return;
}
users = users.filter(user => user.id != id);
await writeDB("users.json", users);
res.writeHead(200, {"Content-Type": "application/json"});
res.end(JSON.stringify({message: "user successfully deleted !", status: 200}));



}else if (pathname.startsWith("/users/") && method === "PUT") {
    let id = pathname.split("/")[2]; 
    let body = "";


    req.on("data", (chunk) => {
        body += chunk.toString();
    });

    req.on("end", async () => {

        if (!body) {
            res.writeHead(400, { "Content-Type": "application/json" });
            return res.end(JSON.stringify({ message: "Empty body", status: 400 }));
        }

        let updatedData;
        try {
            updatedData = JSON.parse(body);
        } catch (err) {
            res.writeHead(400, { "Content-Type": "application/json" });
            return res.end(JSON.stringify({ message: "Invalid JSON", status: 400 }));
        }

        let users = await readDB("users.json");
        let userIndex = users.findIndex(user => user.id == id);

        if (userIndex == -1) {
            res.writeHead(404, { "Content-Type": "application/json" });
            return res.end(JSON.stringify({ message: "User not found!", status: 404 }));
        }

   
        users[userIndex] = { ...users[userIndex], ...updatedData };

        await writeDB("users.json", users); 
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({
            message: "User successfully updated!",
            status: 200,
          
        }));
    });
}
   
});

let PORT = process.env.PORT || 3000;    

server.listen(PORT, () => console.log(`Server is running on port ${PORT}`));
    