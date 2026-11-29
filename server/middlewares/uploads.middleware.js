const multer = require('multer');
const path = require('path');
//you can use MIME for security or seperating uploads from the system
const fileFilter = (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const allowed = ['.png', '.jpg', '.jpeg']
    if (!allowed.includes(extension)) {
        const err = new Error('Only Images allowed')
        err.status = 400
        return cb(err, false) //giving the callback function an error instead of null
    }
    cb(null,true); //true means pass to the next step
} 
//Vercel's filesystem is read-only (except /tmp): files parsed into memory
//there and rejected before any controller; local runs keep server/uploads
const isVercel = !!process.env.VERCEL
const storage = isVercel
    ? multer.memoryStorage()
    : multer.diskStorage({
        destination:(req,file,cb)=>{
            cb(null,'uploads')
        },
        filename:(req,file,cb)=>{
            cb(null, Date.now() +'_' +  file.originalname)
        }
    })

const MB = 1024 * 1024 //magic number

const upload = multer({
    storage, fileFilter, limits:{fileSize:MB*2} //max file size in bytes
})

//runs after multer: on Vercel any real file upload is refused with 501
const rejectUploads = (req, res, next) => {
    if (isVercel && req.files && req.files.length) {
        return res.status(501).json({ error: 'Image upload is disabled in this deployment' })
    }
    next()
}

module.exports = {upload, rejectUploads}