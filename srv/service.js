const cds = require('@sap/cds');

module.exports = class mylibrary extends cds.ApplicationService {
    async init() {
        const { Books } = this.entities;

        /**
         * Borrow Action
         */
        this.before('Borrow', async (req) => {
            const { bookID } = req.data;
            
            // Use req.tx to ensure we read from the active transaction connection
            const targetBook = await req.tx.run(SELECT.one.from(Books).where({ ID: bookID }));
            
            if (!targetBook) {
                return req.error(404, `Book with tracking code ID ${bookID} does not exist.`);
            }
            if (targetBook.status === 'Borrowed') {
                return req.error(400, `The Book "${targetBook.title}" is already out on loan.`);
            }
            
            req.context = { targetBook }; 
        });

        this.on('Borrow', async (req) => {
            const { bookID, EmployeeID } = req.data;
            
            const targetDueDate = new Date();
            targetDueDate.setDate(targetDueDate.getDate() + 15);
            const formattedDate = targetDueDate.toISOString().split('T')[0];

            // Explicitly bind the database update to the current request transaction context
            await req.tx.run(
                UPDATE(Books)
                    .set({ 
                        status: 'Borrowed', 
                        dueDate: formattedDate,
                        assignedTo: EmployeeID 
                    })
                    .where({ ID: bookID })
            );

            return formattedDate;
        });

        this.after('Borrow', async (formattedDate, req) => {
            const { targetBook } = req.context;
            return req.reply(`Transaction Approved: "${targetBook.title}" successfully checked out. Due date: ${formattedDate}.`);
        });

        /**
         *  Return Book Action
         */
        this.before('ReturnBook', async (req) => {
            const { bookID } = req.data;
            const targetBook = await req.tx.run(SELECT.one.from(Books).where({ ID: bookID }));
            
            if (!targetBook) {
                return req.error(404, `Book with tracking code ID ${bookID} could not be resolved.`);
            }
            if (targetBook.status === 'Available') {
                return req.error(400, `Discrepancy: "${targetBook.title}" is already available.`);
            }
            req.context = { targetBook };
        });

        this.on('ReturnBook', async (req) => {
            const { bookID } = req.data;
            
            // Explicitly bind the return update to the active transaction context
            await req.tx.run(
                UPDATE(Books)
                    .set({ 
                        status: 'Available', 
                        dueDate: null,
                        assignedTo: null
                    })
                    .where({ ID: bookID })
            );
            
            return true;
        });

        this.after('ReturnBook', async (success, req) => {
            const { targetBook } = req.context;
            return req.reply(`System Updated: "${targetBook.title}" has been successfully checked back in.`);
        });

        return super.init();
    }
};