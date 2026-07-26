sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/m/Dialog",
    "sap/m/Button",
    "sap/m/Input",
    "sap/m/Label",
    "sap/m/VBox"
], function (Controller, Filter, FilterOperator, MessageBox, MessageToast, Dialog, Button, Input, Label, VBox) {
    "use strict";

    return Controller.extend("com.namespace.libm.corporatelibrarymanagement.controller.Homepage", {

        onInit: function () {},

        // Search / Filter functionality
        onSearch: function (oEvent) {
            var sQuery = oEvent.getParameter("query");
            var aFilters = [];

            if (sQuery) {
                aFilters.push(new Filter("title", FilterOperator.Contains, sQuery));
            }

            var oTable = this.byId("booksTable");
            var oBinding = oTable.getBinding("items");
            if (oBinding) {
                oBinding.filter(aFilters);
            }
        },

        // Manual Refresh
        onRefresh: function () {
            var oTable = this.byId("booksTable");
            var oBinding = oTable.getBinding("items");
            if (oBinding) {
                oBinding.refresh();
            }
        },

        // Interactive Borrow Action with Dialog
        onBorrowPress: function (oEvent) {
            var oItem = oEvent.getSource().getParent().getParent();
            var oContext = oItem.getBindingContext();
            var sBookId = oContext.getProperty("ID");
            var sBookTitle = oContext.getProperty("title");
            var oModel = this.getView().getModel();

            var oInput = new Input({
                placeholder: "e.g. EMP1001"
            });

            var oDialog = new Dialog({
                title: "Borrow: " + sBookTitle,
                type: "Message",
                content: [
                    new VBox({
                        items: [
                            new Label({ text: "Enter Employee ID:", labelFor: oInput }),
                            oInput
                        ]
                    })
                ],
                beginButton: new Button({
                    text: "Confirm Checkout",
                    type: "Emphasized",
                    press: function () {
                        var sEmployeeID = oInput.getValue();
                        if (!sEmployeeID) {
                            MessageToast.show("Please enter an Employee ID.");
                            return;
                        }

                        oDialog.close();

                        // Execute OData Action
                        var oOperation = oModel.bindContext("/Borrow(...)");
                        oOperation.setParameter("bookID", sBookId);
                        oOperation.setParameter("EmployeeID", sEmployeeID);
                        oOperation.setParameter("title", sBookTitle);

                        oOperation.execute().then(function () {
                            MessageBox.success('Successfully checked out "' + sBookTitle + '"!');
                            oModel.refresh();
                        }).catch(function (oError) {
                            MessageBox.error("Error borrowing book: " + (oError.message || oError));
                        });
                    }
                }),
                endButton: new Button({
                    text: "Cancel",
                    press: function () {
                        oDialog.close();
                    }
                }),
                afterClose: function () {
                    oDialog.destroy();
                }
            });

            oDialog.open();
        },

        // Return Action Handler
        onReturnPress: function (oEvent) {
            var oItem = oEvent.getSource().getParent().getParent();
            var oContext = oItem.getBindingContext();
            var sBookId = oContext.getProperty("ID");
            var sBookTitle = oContext.getProperty("title");
            var oModel = this.getView().getModel();

            MessageBox.confirm('Are you sure you want to return "' + sBookTitle + '"?', {
                title: "Check-in Book",
                onClose: function (oAction) {
                    if (oAction === MessageBox.Action.OK) {
                        var oOperation = oModel.bindContext("/ReturnBook(...)");
                        oOperation.setParameter("bookID", sBookId);

                        oOperation.execute().then(function () {
                            MessageBox.success('"' + sBookTitle + '" checked back in successfully!');
                            oModel.refresh();
                        }).catch(function (oError) {
                            MessageBox.error("Error returning book: " + (oError.message || oError));
                        });
                    }
                }
            });
        }
    });
});