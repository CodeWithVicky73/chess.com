const express = require("express")
const socket = require("socket.io")
const http = require("http")
const {Chess} = require("chess.js")
const path=require("path")
const { title } = require("process")

const app =express()
const server = http.createServer(app); // linking the express server and http server
const io=socket(server) //giving access of the server to socket for real time updates

// EJS or Embedded JavaScript is a template engine for JavaScript that is used for web development which allows users to generate
// dynamic HTML markup using JavaScript code within HTML templates. It is designed to simplify the process of rendering dynamic 
// content in web applications. It contains a mixture of HTML and JavaScript which makes it easy to generate dynamic content based
//  on data from your application

const chess=new Chess() ;// all chess logic comes here by chess.js
let players={}
let currentPlayer="w";
app.set("view engine","ejs")
app.use(express.static(path.join(__dirname,"public"))); // for using of static files images,videos e.t.c 
app.get("/",(req,res)=>{
    res.render("index",{title:"Chess Game"})
})
io.on("connection",function (uniquesocket){
    console.log("connected")
    if(!players.white){
        players.white=uniquesocket.id;
        uniquesocket.emit("playerRole","w");
    }else if(!players.black){
        players.black=uniquesocket.id;
        uniquesocket.emit("playerRole","b");
    }else{
        uniquesocket.emit("spectatorRole")
    }

    uniquesocket.on("disconnect",function (){
        if(uniquesocket.id===players.white){
            delete players.white
        }else if(uniquesocket.id===players.black){
            delete players.black
        }
    })
    uniquesocket.on("move",(move)=>{
        try {
            if(chess.turn() === "w" && uniquesocket.id!==players.white) return ;
            if(chess.turn() === "b" && uniquesocket.id!==players.black) return ;
            const result =chess.move(move);
            if(result){
                currentPlayer=chess.turn();
                io.emit("move",move);
                io.emit("boardState",chess.fen()) 
            }else{
                console.log("Invalid move ",move);
                uniquesocket.emit("invalidMove",move)
            }
            
        } catch (error) {
            console.log(error)
            uniquesocket.emit("Invalid move  " ,move)
            alert("invalid move")
            return 
        }
    })
})
server.listen(3000,function(){
    console.log("3000 activated")
})