import app from "./src/app.js";
import {connect} from "./src/broker/rabbit.js";
import startListener from "./src/broker/listener.js";
import config from "./src/config/config.js";
const PORT = config.PORT || 3000;

connect().then(startListener);

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});