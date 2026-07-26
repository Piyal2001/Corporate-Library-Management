using mylibrary as service from '../srv/service';

// Annotate the Books entity for Fiori Elements (List Report & Object Page)
annotate service.Books with @(
    // Header Info for Object Page
    UI.HeaderInfo : {
        TypeName       : 'Book',
        TypeNamePlural : 'Books',
        Title          : { $Type : 'UI.DataField', Value : title },
        Description    : { $Type : 'UI.DataField', Value : status }
    },

    // Top Filter Bar
    UI.SelectionFields : [
        title,
        status,
        assignedTo
    ],

    // Main Table Columns
    UI.LineItem : [
        {
            $Type : 'UI.DataField',
            Value : title,
            Label : 'Book Title'
        },
        {
            $Type : 'UI.DataField',
            Value : status,
            Label : 'Status'
        },
        {
            $Type : 'UI.DataField',
            Value : dueDate,
            Label : 'Due Date'
        },
        {
            $Type : 'UI.DataField',
            Value : assignedTo,
            Label : 'Assigned To'
        },
        {
            $Type : 'UI.DataField',
            Value : managedBy,
            Label : 'Managed By'
        }
    ],

    // Detail View Sections (Object Page)
    UI.FieldGroup #GeneralInfo : {
        $Type : 'UI.FieldGroupType',
        Data  : [
            { $Type : 'UI.DataField', Value : title, Label : 'Title' },
            { $Type : 'UI.DataField', Value : status, Label : 'Status' },
            { $Type : 'UI.DataField', Value : dueDate, Label : 'Due Date' },
            { $Type : 'UI.DataField', Value : assignedTo, Label : 'Assigned To' },
            { $Type : 'UI.DataField', Value : managedBy, Label : 'Managed By' }
        ]
    },

    UI.Facets : [
        {
            $Type  : 'UI.ReferenceFacet',
            ID     : 'GeneralFacet',
            Label  : 'Book Details',
            Target : '@UI.FieldGroup#GeneralInfo'
        },
        {
            $Type  : 'UI.ReferenceFacet',
            ID     : 'AuthorsFacet',
            Label  : 'Authors',
            Target : 'authors/@UI.LineItem'
        }
    ]
);

// Annotations for nested Authors table inside Book Details
annotate service.BookAuthors with @(
    UI.LineItem : [
        {
            $Type : 'UI.DataField',
            Value : author.name,
            Label : 'Author Name'
        },
        {
            $Type : 'UI.DataField',
            Value : author.bio,
            Label : 'Biography'
        }
    ]
);