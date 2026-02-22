import connectDb from "./src/database/db.js";
import app from "./src/app.js";
import config from "./src/config/config.js";
import {connect} from "./src/broker/rabbit.js";



const PORT = config.PORT

connectDb();
connect();

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});