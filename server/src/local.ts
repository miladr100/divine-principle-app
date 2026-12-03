import app, { connect } from './index';

const port = Number(process.env.PORT || 4000);
connect().catch((error) => console.error(error));
app.listen(port, () => console.log(`API em http://localhost:${port}`));
