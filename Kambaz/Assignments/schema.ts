import mongoose from "mongoose";
// Dates stay YYYY-MM-DD strings: that is what the editor's date inputs and the list read and write
const schema = new mongoose.Schema({
  _id: String,
  title: String,
  description: String,
  course: String,
  points: Number,
  due: String,
  available: String,
  until: String,
},
{ collection: "assignments" });
export default schema;
